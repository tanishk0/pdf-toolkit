import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

export default function ToolsLayout({ children }) {
  return (
    <>
      <Navbar />
      <div className="tool-layout">
        <Sidebar />
        <main className="tool-main">
          {children}
        </main>
      </div>
    </>
  );
}
