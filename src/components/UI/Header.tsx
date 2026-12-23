import { convertTime } from "@/utils/convertTime";
import { LayoutDashboard, LayoutList, Moon, Sun } from "lucide-react";
import { useEffect, useState, type MouseEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useCustomContext } from "../../hooks/use-context";
import { useHandleBackReload } from "@/hooks/useHandleBackReload";

interface HeaderProps {
  onBack: () => void;
  locationPath: string;
}
const Header = (props: HeaderProps) => {
  const { locationPath } = props;
  const navigate = useNavigate();
  const [theme, setTheme] = useState<"light" | "dark">(() =>
    document.documentElement.classList.contains("dark") ? "dark" : "light",
  );

  useEffect(() => {
    const isDark = theme === "dark";
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.classList.toggle("light", !isDark);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const handleThemeClick = (event: MouseEvent<HTMLButtonElement>) => {
    // Keyboard/assistive-technology activation has no meaningful pointer side.
    if (event.detail === 0) {
      setTheme((current) => (current === "dark" ? "light" : "dark"));
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    const clickedRightSide = event.clientX >= bounds.left + bounds.width / 2;
    setTheme(clickedRightSide ? "light" : "dark");
  };

  const {
    setShowList,
    setTimeCountDown,
    timeCountDown,
    setTimeDoTest,
    completeQuiz,
  } = useCustomContext();

  const [searchParams] = useSearchParams();
  const timeParam = Number(searchParams.get("time")) || 0;

  // useHandleBackReload();
  useEffect(() => {
    if (completeQuiz) return;
    // 1. Đọc dữ liệu từ localStorage

    if (!timeParam || Number(timeParam) <= 0) return;

    const savedTimeData = JSON.parse(
      localStorage.getItem("timeDoTest") || "{}",
    );
    let id: NodeJS.Timeout | undefined;
    if (savedTimeData !== undefined) {
      // Lấy totalTime gốc, nếu chưa có (lần đầu vào) thì lấy từ timeParam trên URL hoặc context

      const totalTime = Number(savedTimeData?.totalTime) || timeParam;

      // Ưu tiên lấy thời gian đang chạy dở, nếu không có thì lấy đúng bằng totalTime ban đầu
      const initialTimeLeft =
        savedTimeData?.timeRemaining !== undefined
          ? Number(savedTimeData.timeRemaining)
          : totalTime;

      // 2. Khởi tạo giá trị ban đầu cho Context (Đảm bảo không bao giờ bị undefined)
      setTimeCountDown(initialTimeLeft);
      setTimeDoTest(totalTime);

      // Biến tạm để chạy ngầm chuẩn xác từng giây
      let currentSeconds = initialTimeLeft;

      // 3. Chạy đồng hồ đếm ngược
      id = setInterval(() => {
        if (currentSeconds <= 1) {
          clearInterval(id);
          localStorage.setItem(
            "timeDoTest",
            JSON.stringify({
              totalTime,
              timeSuspend: totalTime,
              timeRemaining: totalTime,
            }),
          );
          return;
        }

        currentSeconds -= 1;

        // Cập nhật lên giao diện (Context)
        setTimeCountDown(currentSeconds);

        // Tính số giây ĐÃ LÀM chuẩn xác = Tổng thời gian - Thời gian còn lại
        const actualTimeSpent = totalTime - currentSeconds;

        // Lưu vào bộ nhớ tạm phòng khi học sinh F5
        localStorage.setItem(
          "timeDoTest",
          JSON.stringify({
            totalTime,
            timeSuspend: actualTimeSpent, // Luôn tăng tiến chính xác, không sợ F5
            timeRemaining: currentSeconds,
          }),
        );
      }, 1000);
    }

    return () => clearInterval(id);
  }, [timeParam, completeQuiz]);

  return (
    <>
      {/* ── Sticky header ── */}
      <header className="sticky top-0 z-[100] bg-devotion-neon/95 backdrop-blur-md border-b border-[#2a231a]">
        {/* Top row */}
        <div className="flex items-center justify-between px-6 lg:px-8 py-3.5">
          {/* <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="w-8 h-8 rounded-lg bg-[#1e1810] border border-[#2e2418] flex items-center justify-center hover:bg-[#2a2018] transition-colors"
            >
              <ChevronLeft size={15} className="text-[#c8a46e]" />
            </button>
            <div>
              <p className="text-xs text-[#6b5e4a] font-medium">
                Faith Quiz · Matthew 5–7
              </p>
              <h1 className="text-base font-bold text-white leading-tight">
                Knowledge Check
              </h1>
            </div>
          </div> */}
          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => navigate("/")}
          >
            <div className="w-10 h-10 glass-card flex items-center justify-center text-devotion-gold">
              <LayoutDashboard size={24} />
            </div>
            <div>
              <h1 className="font-display font-bold text-xl tracking-tight">
                QUIZZY
              </h1>
              <p className="text-[10px] text-slate-400 uppercase tracking-[0.2em]">
                Quiz Platform
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              role="switch"
              aria-checked={theme === "dark"}
              onClick={handleThemeClick}
              className={`relative h-10 w-20 shrink-0 rounded-full border shadow-sm transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-devotion-gold/60 ${
                theme === "dark"
                  ? "border-[#3e3020] bg-[#1a1510]"
                  : "border-[#C9BF9F] bg-[#F1E5C5]"
              }`}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            >
              <span
                aria-hidden="true"
                className={`absolute h-8 w-8 top-[0.2rem] rounded-full shadow-md transition-transform duration-300 ${
                  theme === "dark"
                    ? "translate-x-0 bg-[#292720] left-[0.15rem]"
                    : "translate-x-10 bg-[#FFFDF4] left-1"
                }`}
              />
              <Sun
                aria-hidden="true"
                size={16}
                className={`absolute right-[9px] top-1/2 z-10 -translate-y-1/2 transition-colors ${
                  theme === "light" ? "text-[#A96F20]" : "text-[#A96F20]"
                }`}
              />
              <Moon
                aria-hidden="true"
                size={16}
                className={`absolute left-[9px] top-1/2 z-10 -translate-y-1/2 transition-colors ${
                  theme === "dark" ? "text-[#FFFDF4]" : "text-[#625F55]"
                }`}
              />
            </button>
            {/* Random Picker */}
            <a href="/random-picker" className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-[#1a1510] border border-[#2e2418] rounded-lg">
              <span className="text-2xl">
                  🎲
                </span>
              <span className="text-sm font-normal text-[#c8a46e]">
                  Random Picker
                </span>
            </a>
            {/* Time */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-[#1a1510] border border-[#2e2418] rounded-lg">
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                <circle
                  cx="6.5"
                  cy="6.5"
                  r="5.5"
                  stroke="#6b5e4a"
                  strokeWidth="1.2"
                />
                <path
                  d="M6.5 4v3l2 1.5"
                  stroke="#c8a46e"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </svg>
              {locationPath.includes("/quiz") && (
                <span className="text-xs font-mono font-semibold text-[#c8a46e]">
                  {completeQuiz
                    ? convertTime(
                        Number(JSON.parse(localStorage.getItem("timedDoTest") || "{}") ?? 0))
                    : `${Math.floor(timeCountDown / 60)}:${String(timeCountDown % 60).padStart(2, "0")}`}
                </span>
              )}
            </div>
            {/* Score */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-[#1a1510] border border-[#2e2418] rounded-lg">
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                <path
                  d="M6.5 1.5l1.2 2.4 2.7.4-1.95 1.9.46 2.66L6.5 7.5l-2.41 1.36.46-2.66L2.6 4.34l2.7-.4z"
                  fill="#c8a46e"
                />
              </svg>
              {locationPath.includes("/quiz") && (
                <span className="text-xs font-semibold text-[#c8a46e]">
                  {450} pts
                </span>
              )}
            </div>
            {/* All Questions button */}
            {locationPath.includes("/quiz") && (
              <button
                onClick={() => setShowList(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1a1510] border border-[#2e2418] rounded-lg text-xs font-semibold text-[#7a6b55] hover:text-[#c8a46e] hover:border-[#3e3020] transition-all"
              >
                <LayoutList size={13} />
                <span className="inline">All Questions</span>
              </button>
            )}
          </div>
        </div>
      </header>
    </>
  );
};

export default Header;
