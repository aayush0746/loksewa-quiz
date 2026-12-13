import { getExamWindowState } from "@/lib/time-window";
import { QuizPortal } from "@/components/QuizPortal";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const initialWindow = getExamWindowState();
  return <QuizPortal initialWindow={initialWindow} />;
}
