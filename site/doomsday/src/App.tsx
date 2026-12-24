import { Desk } from "./components/Desk";
import { Shell } from "./components/Shell";
import { Games } from "./pages/Games";
import { Home } from "./pages/Home";
import { Recaps } from "./pages/Recaps";
import { Rules } from "./pages/Rules";
import { TitlePage } from "./pages/TitlePage";
import { Watch } from "./pages/Watch";
import { usePath } from "./router";

function Page({ path }: { path: string }) {
  const parts = path.split("/").filter(Boolean);
  if (parts.length === 0) return <Home />;
  if (parts[0] === "watch") return <Watch />;
  if (parts[0] === "recaps") return <Recaps />;
  if (parts[0] === "games") return <Games play={parts[1]} />;
  if (parts[0] === "desk") return <Desk />;
  if (parts[0] === "rules") return <Rules />;
  if (parts[0] === "t" && parts[1]) return <TitlePage id={parts[1]} />;
  return <Home />;
}

export function App() {
  const path = usePath();
  return (
    <Shell>
      <Page path={path} />
    </Shell>
  );
}
