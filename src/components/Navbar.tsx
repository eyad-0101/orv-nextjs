"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import SearchOverlay from "./SearchOverlay";

export default function Navbar() {
  const pathname = usePathname();
  const [showSearch, setShowSearch] = useState(false);

  return (
    <nav
      style={{
        position: "sticky",
        top: 0,
        zIndex: 100,
        backdropFilter: "blur(10px)",
        background: "rgba(0,0,0,0.2)",
      }}
      className="navbar navbar-expand-sm navbar-dark"
    >
      <div className="container">
        <Link className="navbar-brand" href="/">
          Omniscient Reader
        </Link>
        <button
          className="navbar-toggler d-lg-none"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#collapsibleNavId"
          aria-controls="collapsibleNavId"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="collapsibleNavId">
          <ul className="navbar-nav ms-auto mt-2 mt-lg-0">
            <li className="nav-item">
              <Link
                className={`nav-link ${pathname === "/" ? "active" : ""}`}
                href="/"
              >
                Home
                {pathname === "/" && (
                  <span className="visually-hidden">(current)</span>
                )}
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className={`nav-link ${
                  pathname === "/scenarios" ? "active" : ""
                }`}
                href="/scenarios"
              >
                Scenarios
                {pathname === "/scenarios" && (
                  <span className="visually-hidden">(current)</span>
                )}
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className={`nav-link ${
                  pathname === "/incarnations" ? "active" : ""
                }`}
                href="/incarnations"
              >
                Incarnations
                {pathname === "/incarnations" && (
                  <span className="visually-hidden">(current)</span>
                )}
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className={`nav-link ${
                  pathname === "/constellations" ? "active" : ""
                }`}
                href="/constellations"
              >
                Constellations
                {pathname === "/constellations" && (
                  <span className="visually-hidden">(current)</span>
                )}
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className={`nav-link ${pathname === "/world" ? "active" : ""}`}
                href="/world"
              >
                World
                {pathname === "/world" && (
                  <span className="visually-hidden">(current)</span>
                )}
              </Link>
            </li>
            <li className="nav-item">
              <button
                className="nav-link"
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                }}
                onClick={() => setShowSearch(true)}
              >
                Search 🔍
              </button>
            </li>
          </ul>
        </div>
      </div>
      {showSearch && <SearchOverlay onClose={() => setShowSearch(false)} />}
    </nav>
  );
}
