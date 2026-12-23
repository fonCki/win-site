import { useState, useEffect, useCallback, useRef } from 'react';
import styled from 'styled-components';
import { showDialog } from '../../../Desktop/dialogBus';

type CellState = {
  isMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  adjacentMines: number;
};

type GameState = 'playing' | 'won' | 'lost';

// --- Artwork drawn as SVG so it stays crisp at any size ---

type Face = 'smile' | 'surprised' | 'cool' | 'dead';

const FaceIcon = ({ face }: { face: Face }) => (
  <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
    <circle cx="10" cy="10" r="8.5" fill="#ffff00" stroke="#000" strokeWidth="1" />
    {face === 'cool' && (
      <>
        <path d="M3 7.5h14M5 7.5v2.5h3.4V7.5M11.6 7.5v2.5H15V7.5" fill="#000" stroke="#000" strokeWidth="1" />
        <path d="M6 13q4 3 8 0" fill="none" stroke="#000" strokeWidth="1" />
      </>
    )}
    {face === 'dead' && (
      <>
        <path d="M5.5 6l3 3M8.5 6l-3 3M11.5 6l3 3M14.5 6l-3 3" stroke="#000" strokeWidth="1" />
        <path d="M6 14.5q4 -3 8 0" fill="none" stroke="#000" strokeWidth="1" />
      </>
    )}
    {face === 'surprised' && (
      <>
        <rect x="6" y="6" width="2" height="2" fill="#000" />
        <rect x="12" y="6" width="2" height="2" fill="#000" />
        <circle cx="10" cy="13" r="2" fill="none" stroke="#000" strokeWidth="1" />
      </>
    )}
    {face === 'smile' && (
      <>
        <rect x="6" y="6" width="2" height="2" fill="#000" />
        <rect x="12" y="6" width="2" height="2" fill="#000" />
        <path d="M6 12q4 3.5 8 0" fill="none" stroke="#000" strokeWidth="1" />
      </>
    )}
  </svg>
);

const MineIcon = ({ crossed = false }: { crossed?: boolean }) => (
  <svg width="15" height="15" viewBox="0 0 15 15" aria-hidden="true">
    <path d="M7.5 1v13M1 7.5h13M3 3l9 9M12 3l-9 9" stroke="#000" strokeWidth="1" />
    <circle cx="7.5" cy="7.5" r="4.5" fill="#000" />
    <rect x="5" y="5" width="2" height="2" fill="#fff" />
    {crossed && <path d="M1.5 1.5l12 12M13.5 1.5l-12 12" stroke="#ff0000" strokeWidth="1.6" />}
  </svg>
);

const FlagIcon = () => (
  <svg width="15" height="15" viewBox="0 0 15 15" aria-hidden="true">
    <path d="M8 2v9" stroke="#000" strokeWidth="1" />
    <path d="M8 2L3 4.5 8 7z" fill="#ff0000" />
    <path d="M5 11h5v1H5zM3 12h9v2H3z" fill="#000" />
  </svg>
);

// Seven-segment digits for the two counters
const SEGMENTS: Record<string, string> = {
  '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc',
  '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abfgcd',
};
const SEGMENT_SHAPES: Record<string, string> = {
  a: '2,1 11,1 9,3 4,3',
  b: '12,2 12,10 10,9 10,4',
  c: '12,13 12,21 10,19 10,14',
  d: '2,22 11,22 9,20 4,20',
  e: '1,13 1,21 3,19 3,14',
  f: '1,2 1,10 3,9 3,4',
  g: '3,11.5 4.5,10.3 8.5,10.3 10,11.5 8.5,12.7 4.5,12.7',
};

const Digits = ({ value, label }: { value: string; label: string }) => (
  <Counter role="img" aria-label={label}>
    <span>{value}</span>
    {value.split('').map((digit, i) => (
      <svg key={i} width="13" height="23" viewBox="0 0 13 23" aria-hidden="true">
        {Object.entries(SEGMENT_SHAPES).map(([name, points]) => (
          <polygon key={name} points={points} fill={SEGMENTS[digit]?.includes(name) ? '#ff0000' : '#500000'} />
        ))}
      </svg>
    ))}
  </Counter>
);


const ROWS = 9;
const COLS = 9;
const MINES = 10;

const createEmptyBoard = (): CellState[][] => {
  return Array(ROWS).fill(null).map(() =>
    Array(COLS).fill(null).map(() => ({
      isMine: false,
      isRevealed: false,
      isFlagged: false,
      adjacentMines: 0,
    }))
  );
};

const placeMines = (board: CellState[][], firstRow: number, firstCol: number): void => {
  let minesPlaced = 0;
  while (minesPlaced < MINES) {
    const row = Math.floor(Math.random() * ROWS);
    const col = Math.floor(Math.random() * COLS);
    // Don't place mine on first click or adjacent to it
    const isNearFirstClick = Math.abs(row - firstRow) <= 1 && Math.abs(col - firstCol) <= 1;
    if (!board[row][col].isMine && !isNearFirstClick) {
      board[row][col].isMine = true;
      minesPlaced++;
    }
  }
};

const calculateAdjacent = (board: CellState[][]): void => {
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      if (board[row][col].isMine) continue;
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = row + dr;
          const nc = col + dc;
          if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && board[nr][nc].isMine) {
            count++;
          }
        }
      }
      board[row][col].adjacentMines = count;
    }
  }
};

function revealCell(row: number, col: number, currentBoard: CellState[][]) {
  if (row < 0 || row >= ROWS || col < 0 || col >= COLS) return;
  const cell = currentBoard[row][col];
  if (cell.isRevealed || cell.isFlagged) return;

  cell.isRevealed = true;

  if (cell.adjacentMines === 0 && !cell.isMine) {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        revealCell(row + dr, col + dc, currentBoard);
      }
    }
  }
}

const Minesweeper = () => {
  const [board, setBoard] = useState<CellState[][]>(createEmptyBoard);
  const [gameState, setGameState] = useState<GameState>('playing');
  const [minesLeft, setMinesLeft] = useState(MINES);
  const [time, setTime] = useState(0);
  const [isFirstClick, setIsFirstClick] = useState(true);
  const [isMouseDown, setIsMouseDown] = useState(false);

  // Touch screens have no right button: holding a cell places a flag.
  const LONG_PRESS_MS = 450;
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastFlag = useRef({ row: -1, col: -1, at: 0 });
  const suppressClick = useRef(false);
  const cancelPress = useCallback(() => {
    if (pressTimer.current) clearTimeout(pressTimer.current);
    pressTimer.current = null;
  }, []);
  useEffect(() => cancelPress, [cancelPress]);

  // Timer
  useEffect(() => {
    if (gameState !== 'playing' || isFirstClick) return;
    const timer = setInterval(() => {
      setTime(t => Math.min(t + 1, 999));
    }, 1000);
    return () => clearInterval(timer);
  }, [gameState, isFirstClick]);

  // The cheat from the original game: type xyzzy, and from then on one pixel
  // in the top-left corner of the screen is black over a mine, white otherwise.
  const [cheat, setCheat] = useState(false);
  const [peek, setPeek] = useState<boolean | null>(null);
  useEffect(() => {
    let typed = '';
    const onKey = (event: KeyboardEvent) => {
      if (event.key.length !== 1) return;
      typed = (typed + event.key.toLowerCase()).slice(-5);
      if (typed === 'xyzzy') setCheat(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const resetGame = useCallback(() => {
    setBoard(createEmptyBoard());
    setGameState('playing');
    setMinesLeft(MINES);
    setTime(0);
    setIsFirstClick(true);
  }, []);



  const checkWin = useCallback((currentBoard: CellState[][]): boolean => {
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const cell = currentBoard[row][col];
        if (!cell.isMine && !cell.isRevealed) return false;
      }
    }
    return true;
  }, []);

  const handleCellClick = useCallback((row: number, col: number) => {
    if (gameState !== 'playing') return;

    if (suppressClick.current) { suppressClick.current = false; return; }
    const cell = board[row][col];
    if (cell.isRevealed || cell.isFlagged) return;

    const newBoard = board.map(r => r.map(c => ({ ...c })));

    if (isFirstClick) {
      placeMines(newBoard, row, col);
      calculateAdjacent(newBoard);
      setIsFirstClick(false);
    }

    if (newBoard[row][col].isMine) {
      // Game over - reveal all mines
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (newBoard[r][c].isMine) {
            newBoard[r][c].isRevealed = true;
          }
        }
      }
      setBoard(newBoard);
      setGameState('lost');
      return;
    }

    revealCell(row, col, newBoard);
    setBoard(newBoard);

    if (checkWin(newBoard)) {
      setGameState('won');
    }
  }, [board, gameState, isFirstClick, checkWin]);

  const toggleFlag = useCallback((row: number, col: number) => {
    if (gameState !== 'playing') return;

    const cell = board[row][col];
    if (cell.isRevealed) return;

    const newBoard = board.map(r => r.map(c => ({ ...c })));
    newBoard[row][col].isFlagged = !cell.isFlagged;
    setBoard(newBoard);
    setMinesLeft(m => cell.isFlagged ? m + 1 : m - 1);
  }, [board, gameState]);

  const handleRightClick = useCallback((e: React.MouseEvent, row: number, col: number) => {
    e.preventDefault();
    // On some phones a long press also raises this event; the press already flagged the cell.
    const pressed = lastFlag.current;
    if (pressed.row === row && pressed.col === col && Date.now() - pressed.at < 800) return;
    toggleFlag(row, col);
  }, [toggleFlag]);

  const handlePressStart = useCallback((e: React.PointerEvent, row: number, col: number) => {
    if (e.pointerType === 'mouse') return;
    cancelPress();
    suppressClick.current = false;
    pressTimer.current = setTimeout(() => {
      pressTimer.current = null;
      suppressClick.current = true;
      lastFlag.current = { row, col, at: Date.now() };
      toggleFlag(row, col);
    }, LONG_PRESS_MS);
  }, [cancelPress, toggleFlag]);

  const formatNumber = (n: number): string => {
    return String(Math.max(0, Math.min(999, n))).padStart(3, '0');
  };

  const getFace = (): Face => {
    if (gameState === 'won') return 'cool';
    if (gameState === 'lost') return 'dead';
    if (isMouseDown) return 'surprised';
    return 'smile';
  };

  const getCellContent = (cell: CellState): React.ReactNode => {
    if (cell.isFlagged && !cell.isRevealed) return gameState === 'lost' && !cell.isMine ? <MineIcon crossed /> : <FlagIcon />;
    if (!cell.isRevealed) return null;
    if (cell.isMine) return <MineIcon />;
    if (cell.adjacentMines === 0) return null;
    return cell.adjacentMines;
  };

  const getNumberColor = (n: number): string => {
    const colors: Record<number, string> = {
      1: '#0000ff',
      2: '#008000',
      3: '#ff0000',
      4: '#000080',
      5: '#800000',
      6: '#008080',
      7: '#000000',
      8: '#808080',
    };
    return colors[n] || '#000';
  };

  return (
    <GameContainer>
      <MenuRow>
        <MenuButton type="button" onClick={resetGame}><u>G</u>ame</MenuButton>
        <MenuButton
          type="button"
          onClick={() => showDialog({ kind: 'message', title: 'Minesweeper', icon: 'info', text: 'Uncover every square that has no mine. A number tells how many mines touch that square. Right-click (or press and hold on a touch screen) to mark a mine. Click the face, or Game, for a new game.' })}
        >
          <u>H</u>elp
        </MenuButton>
      </MenuRow>
      <Frame>
      <Header>
        <Digits value={formatNumber(minesLeft)} label={`${minesLeft} mines left`} />
        <SmileyButton
          aria-label="New game"
          onClick={resetGame}
          onMouseDown={() => setIsMouseDown(true)}
          onMouseUp={() => setIsMouseDown(false)}
          onMouseLeave={() => setIsMouseDown(false)}
        >
          <FaceIcon face={getFace()} />
        </SmileyButton>
        <Digits value={formatNumber(time)} label={`${time} seconds`} />
      </Header>
      <Board
        onMouseDown={() => setIsMouseDown(true)}
        onMouseUp={() => setIsMouseDown(false)}
        onMouseLeave={() => setIsMouseDown(false)}
      >
        {board.map((row, rowIndex) => (
          <Row key={rowIndex}>
            {row.map((cell, colIndex) => (
              <Cell
                key={colIndex}
                role="button"
                tabIndex={0}
                aria-label={`Row ${rowIndex + 1}, column ${colIndex + 1}${cell.isFlagged ? ', flagged' : cell.isRevealed ? ', revealed' : ''}`}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleCellClick(rowIndex, colIndex); } }}
                $revealed={cell.isRevealed}
                $mine={cell.isMine && cell.isRevealed}
                onClick={() => handleCellClick(rowIndex, colIndex)}
                onContextMenu={(e) => handleRightClick(e, rowIndex, colIndex)}
                onPointerDown={(e) => handlePressStart(e, rowIndex, colIndex)}
                onPointerUp={cancelPress}
                onPointerLeave={() => { cancelPress(); if (cheat) setPeek(null); }}
                onPointerEnter={() => { if (cheat) setPeek(cell.isMine); }}
                onPointerCancel={cancelPress}
              >
                <CellContent $color={getNumberColor(cell.adjacentMines)}>
                  {getCellContent(cell)}
                </CellContent>
              </Cell>
            ))}
          </Row>
        ))}
      </Board>
      </Frame>
      {cheat && peek !== null && <CheatPixel $mine={peek} aria-hidden="true" />}
      {gameState === 'won' && <WinMessage>You Win!</WinMessage>}
    </GameContainer>
  );
};

const GameContainer = styled.div`
  background: #c0c0c0;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
`;

const MenuRow = styled.div`
  display: flex;
  padding: 1px 0 2px;
`;

const MenuButton = styled.button`
  font: inherit;
  font-size: 11px;
  color: #000;
  background: none;
  border: 0;
  padding: 2px 6px;
  cursor: default;

  &:hover, &:focus-visible {
    background: #000080;
    color: #fff;
    outline: none;
  }
`;

const Frame = styled.div`
  padding: 6px;
  border: 3px solid;
  border-color: #fff #808080 #808080 #fff;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #c0c0c0;
  padding: 4px 5px;
  margin-bottom: 6px;
  border: 2px solid;
  border-color: #808080 #fff #fff #808080;
`;

const Counter = styled.div`
  position: relative;
  display: flex;
  background: #000;
  padding: 1px;
  border: 1px solid;
  border-color: #808080 #fff #fff #808080;

  /* The number as text, for copy and for tests; the segments are the picture. */
  span {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;

const SmileyButton = styled.button`
  width: 26px;
  height: 26px;
  padding: 0;
  background: #c0c0c0;
  border: 2px solid;
  border-color: #fff #808080 #808080 #fff;
  outline: 1px solid #808080;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;

  &:active {
    border-color: #808080 #c0c0c0 #c0c0c0 #808080;
    border-width: 2px 1px 1px 2px;
  }

  @media (pointer: coarse) {
    width: 34px;
    height: 34px;
  }
`;

const Board = styled.div`
  border: 3px solid;
  border-color: #808080 #fff #fff #808080;
  background: #c0c0c0;
`;

const Row = styled.div`
  display: flex;
`;

const Cell = styled.div<{ $revealed: boolean; $mine: boolean }>`
  touch-action: manipulation;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  width: 24px;
  flex-shrink: 0;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  user-select: none;
  font-size: 14px;
  font-weight: bold;
  font-family: 'Arial Black', Arial, Helvetica, sans-serif;
  line-height: 1;
  border-style: solid;
  border-width: ${props => (props.$revealed ? '1px 0 0 1px' : '2px')};
  border-color: ${props => (props.$revealed ? '#808080' : '#fff #808080 #808080 #fff')};
  background: ${props => (props.$mine ? '#ff0000' : '#c0c0c0')};
  box-sizing: border-box;

  &:active {
    ${props => !props.$revealed && `
      border-width: 1px 0 0 1px;
      border-color: #808080;
    `}
  }
`;

const CellContent = styled.span<{ $color: string }>`
  color: ${props => props.$color};
`;

const CheatPixel = styled.div<{ $mine: boolean }>`
  position: fixed;
  left: 0;
  top: 0;
  width: 2px;
  height: 2px;
  z-index: 100001;
  background: ${p => (p.$mine ? '#000' : '#fff')};
`;

const WinMessage = styled.div`
  text-align: center;
  margin-top: 8px;
  font-weight: bold;
  color: #008000;
  font-size: 14px;
`;

export default Minesweeper;
