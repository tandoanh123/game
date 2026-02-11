import { useEffect, useRef, useState } from "react";
import "./CatchBoxGame.css";

// Vị trí trên bảng (tọa độ lưới)
type Position = {
  x: number;
  y: number;
};

// Hướng di chuyển hợp lệ
type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";

// Cấu hình bàn chơi
const BOARD_SIZE = 20; // bàn 20x20 ô
const SPEED = 150; // thời gian giữa các khung (ms)

export default function CatchBoxGame() {
  // state: mảng ô tạo thành thân rắn (index 0 là đầu)
  const [snake, setSnake] = useState<Position[]>([
    { x: 10, y: 10 },
    { x: 9, y: 10 },
  ]);

  // state: vị trí thức ăn
  const [food, setFood] = useState<Position>({ x: 5, y: 5 });

  // state: hướng hiện tại
  const [direction, setDirection] = useState<Direction>("RIGHT");

  // state: trạng thái kết thúc game
  const [gameOver, setGameOver] = useState<boolean>(false);

  // ref tới phần tử bảng để focus nhận phím (WASD)
  const boardRef = useRef<HTMLDivElement>(null);

  // Focus vào bảng khi component mount để người dùng có thể dùng phím ngay
  useEffect(() => {
    boardRef.current?.focus();
  }, []);

  // Xử lý phím: WASD để điều khiển
  const handleKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const key = e.key.toLowerCase();

    if (key === "w") setDirection("UP"); // W lên
    if (key === "s") setDirection("DOWN"); // S xuống
    if (key === "a") setDirection("LEFT"); // A trái
    if (key === "d") setDirection("RIGHT"); // D phải
  };

  // Game loop: chạy interval liên tục để cập nhật trạng thái rắn
  useEffect(() => {
    if (gameOver) return; // nếu game over thì dừng vòng lặp

    const interval = setInterval(() => {
      setSnake((prev) => {
        // sao chép đầu rắn hiện tại để tính vị trí mới
        const head = { ...prev[0] };

        // di chuyển đầu theo hướng
        if (direction === "UP") head.y -= 1;
        if (direction === "DOWN") head.y += 1;
        if (direction === "LEFT") head.x -= 1;
        if (direction === "RIGHT") head.x += 1;

        // Kiểm tra va chạm với tường: nếu nằm ngoài bàn thì kết thúc
        if (
          head.x < 0 ||
          head.y < 0 ||
          head.x >= BOARD_SIZE ||
          head.y >= BOARD_SIZE
        ) {
          setGameOver(true);
          return prev; // giữ nguyên trạng thái rắn (kết thúc)
        }

        // Kiểm tra va chạm với chính thân rắn
        for (let s of prev) {
          if (s.x === head.x && s.y === head.y) {
            setGameOver(true);
            return prev;
          }
        }

        // Thêm đầu mới vào mảng
        const newSnake = [head, ...prev];

        // Nếu ăn mồi: không pop đuôi (rắn dài lên) và tạo mồi mới
        if (head.x === food.x && head.y === food.y) {
          setFood({
            x: Math.floor(Math.random() * BOARD_SIZE),
            y: Math.floor(Math.random() * BOARD_SIZE),
          });
        } else {
          // Nếu không ăn: di chuyển bình thường -> loại bỏ ô cuối
          newSnake.pop();
        }

        // Trả về trạng thái rắn mới
        return newSnake;
      });
    }, SPEED);

    // cleanup: xóa interval khi component unmount hoặc khi phụ thuộc thay đổi
    return () => clearInterval(interval);
  }, [direction, food, gameOver]);

  // Hàm khởi động lại trò chơi về trạng thái ban đầu
  const resetGame = () => {
    setSnake([
      { x: 10, y: 10 },
      { x: 9, y: 10 },
    ]);
    setDirection("RIGHT");
    setGameOver(false);
    // focus lại bảng để nhận phím
    boardRef.current?.focus();
  };

  // Render UI: tiêu đề, bảng dạng grid, thông báo game over và hướng dẫn
  return (
    <div className="game-wrapper">
      <div className="game-header">
        <h1>🐍 Snake Game (WASD)</h1>
        {/* Hiển thị độ dài rắn */}
        <div className="score-badge">Length: {snake.length}</div>
      </div>

      {/* Bảng chơi: mỗi ô là một phần tử div, dùng grid để xếp */}
      <div
        ref={boardRef}
        tabIndex={0} // để div có thể nhận focus và bắt phím
        onKeyDown={handleKey}
        className="board"
        style={{ gridTemplateColumns: `repeat(${BOARD_SIZE}, 1fr)` }}
      >
        {Array.from({ length: BOARD_SIZE * BOARD_SIZE }).map((_, i) => {
          // Tính tọa độ x,y từ index i (theo hàng)
          const x = i % BOARD_SIZE;
          const y = Math.floor(i / BOARD_SIZE);

          // Kiểm tra ô này có nằm trong thân rắn hoặc là mồi không
          const isSnake = snake.some((s) => s.x === x && s.y === y);
          const isFood = food.x === x && food.y === y;

          // Gán class để style khác nhau cho ô rắn / mồi / trống
          const className = `cell ${isSnake ? "snake" : isFood ? "food" : ""}`.trim();

          return <div key={i} className={className} />;
        })}
      </div>

      {/* Hiển thị overlay khi game over */}
      {gameOver && (
        <div className="game-over">
          <h2>💀 Game Over</h2>
          <button className="btn secondary" onClick={resetGame}>Restart</button>
        </div>
      )}

      <p>Click vào bảng game rồi dùng W A S D để chơi</p>
    </div>
  );
}
