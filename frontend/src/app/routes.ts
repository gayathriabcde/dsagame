import { createBrowserRouter } from "react-router";
import { Root } from "./components/Root";
import { Home } from "./components/Home";
import { Learn } from "./components/Learn";
import { TopicDetail } from "./components/TopicDetail";
import { LearningGame } from "./components/LearningGame";
import { Problems } from "./components/Problems";
import { ProblemSolve } from "./components/ProblemSolve";
import { ProblemsGame } from "./components/ProblemsGame";
import { MineCodeGame } from "./components/MineCodeGame";
import { Profile } from "./components/Profile";
import { NotFound } from "./components/NotFound";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: Home },
      { path: "learn", Component: Learn },
      { path: "learn/:topicId", Component: TopicDetail },
      { path: "learn/:topicId/game", Component: LearningGame },
      { path: "problems", Component: Problems },
      { path: "problems/:problemId", Component: ProblemSolve },
      { path: "problems/:problemId/game", Component: ProblemsGame },
      { path: "minecode", Component: MineCodeGame },
      { path: "profile", Component: Profile },
      { path: "*", Component: NotFound },
    ],
  },
]);