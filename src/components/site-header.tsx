"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import ThemeToggle from "@/app/theme-toggle";
import HeaderSearchPanel from "@/components/header-search-panel";
import { track } from "@/lib/analytics";
import { SITE_NAME } from "@/lib/catalog";

type NavItem = {
  label: string;
  href: string;
  external?: boolean;
};

const PRIMARY_NAV_ITEMS: NavItem[] = [
  { label: "Papers", href: "/papers" },
  { label: "Saved", href: "/saved" },
  { label: "Contribute", href: "/contribute" },
  { label: "About", href: "/about" },
  { label: "Help", href: "/help" },
];

const MOBILE_MENU_ITEMS: NavItem[] = [
  { label: "Papers", href: "/papers" },
  { label: "Saved", href: "/saved" },
  { label: "Contribute", href: "/contribute" },
  { label: "About", href: "/about" },
  { label: "Help", href: "/help" },
  { label: "Contact", href: "/contact" },
  { label: "Feedback", href: "/feedback" },
];

function isCurrentPath(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinkClass(active: boolean): string {
  return active
    ? "inline-flex min-h-9 items-center border-b-2 border-ink px-2 text-sm font-semibold whitespace-nowrap text-ink"
    : "inline-flex min-h-9 items-center border-b-2 border-transparent px-2 text-sm font-medium whitespace-nowrap text-ink-secondary transition-colors hover:text-ink";
}

const SEARCH_CLOSE_DELAY_MS = 300;

type OpenPanelState =
  | { kind: "menu"; pathname: string }
  | { kind: "search"; pathname: string }
  | null;

export default function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  const [openPanel, setOpenPanel] = useState<OpenPanelState>(null);
  const menuOpen =
    openPanel?.kind === "menu" && openPanel.pathname === pathname;
  const searchOpen =
    openPanel?.kind === "search" && openPanel.pathname === pathname;
  const headerRef = useRef<HTMLElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const searchButtonRef = useRef<HTMLButtonElement | null>(null);
  const searchPanelRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const pointerInsideButtonRef = useRef(false);
  const pointerInsidePanelRef = useRef(false);

  function clearCloseTimer() {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }

  function isUserActivelySearching(): boolean {
    const active = document.activeElement;
    const panel = searchPanelRef.current;
    if (!panel || !(active instanceof Node) || !panel.contains(active)) {
      return false;
    }
    const input = panel.querySelector<HTMLInputElement>('input[type="search"]');
    if (!input) {
      return false;
    }
    return (
      input.value.trim().length > 0 ||
      input.hasAttribute("aria-activedescendant")
    );
  }

  function closeSearchPanel(returnFocus: boolean) {
    clearCloseTimer();
    pointerInsidePanelRef.current = false;
    setOpenPanel(null);
    if (returnFocus) {
      searchButtonRef.current?.focus();
    }
  }

  useEffect(() => {
    clearCloseTimer();
    pointerInsideButtonRef.current = false;
    pointerInsidePanelRef.current = false;
    return () => {
      clearCloseTimer();
    };
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen && !searchOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (menuOpen) {
          setOpenPanel(null);
          menuButtonRef.current?.focus();
        } else if (searchOpen) {
          clearCloseTimer();
          pointerInsidePanelRef.current = false;
          setOpenPanel(null);
          searchButtonRef.current?.focus();
        }
      }
    }

    function handlePointerDown(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Node)) {
        return;
      }

      if (menuOpen && headerRef.current && !headerRef.current.contains(target)) {
        setOpenPanel(null);
        return;
      }

      if (
        searchOpen &&
        !searchButtonRef.current?.contains(target) &&
        !searchPanelRef.current?.contains(target)
      ) {
        clearCloseTimer();
        pointerInsidePanelRef.current = false;
        setOpenPanel(null);

        const clickedInteractive =
          target instanceof Element &&
          Boolean(
            target.closest(
              "a, button, input, select, textarea, summary, label, [tabindex]",
            ),
          );
        if (!clickedInteractive) {
          window.setTimeout(() => {
            searchButtonRef.current?.focus();
          }, 0);
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [menuOpen, searchOpen]);

  function scheduleCloseIfIdle() {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      if (pointerInsideButtonRef.current || pointerInsidePanelRef.current) {
        return;
      }
      if (isUserActivelySearching()) {
        return;
      }
      setOpenPanel((current) => (current?.kind === "search" ? null : current));
    }, SEARCH_CLOSE_DELAY_MS);
  }

  function handleSearchButtonPointerEnter(
    event: ReactPointerEvent<HTMLButtonElement>,
  ) {
    if (event.pointerType !== "mouse") {
      return;
    }
    pointerInsideButtonRef.current = true;
    clearCloseTimer();
  }

  function handleSearchButtonPointerLeave(
    event: ReactPointerEvent<HTMLButtonElement>,
  ) {
    if (event.pointerType !== "mouse") {
      return;
    }
    pointerInsideButtonRef.current = false;
    if (searchOpen) {
      scheduleCloseIfIdle();
    }
  }

  function handleSearchPanelPointerEnter(
    event: ReactPointerEvent<HTMLDivElement>,
  ) {
    if (event.pointerType !== "mouse") {
      return;
    }
    pointerInsidePanelRef.current = true;
    clearCloseTimer();
  }

  function handleSearchPanelPointerLeave(
    event: ReactPointerEvent<HTMLDivElement>,
  ) {
    if (event.pointerType !== "mouse") {
      return;
    }
    pointerInsidePanelRef.current = false;
    scheduleCloseIfIdle();
  }

  function handleSearchPanelBlurCapture(event: FocusEvent<HTMLDivElement>) {
    const next = event.relatedTarget;
    if (
      next instanceof Node &&
      (searchPanelRef.current?.contains(next) ||
        searchButtonRef.current === next)
    ) {
      return;
    }
    if (!pointerInsideButtonRef.current && !pointerInsidePanelRef.current) {
      scheduleCloseIfIdle();
    }
  }

  function toggleMenu() {
    clearCloseTimer();
    pointerInsidePanelRef.current = false;
    const nextOpen = !menuOpen;
    track("menu_toggle", { open: nextOpen });
    setOpenPanel(nextOpen ? { kind: "menu", pathname } : null);
  }

  function toggleSearch() {
    clearCloseTimer();
    if (searchOpen) {
      pointerInsidePanelRef.current = false;
      setOpenPanel(null);
      return;
    }
    setOpenPanel({ kind: "search", pathname });
  }

  function closePanel() {
    clearCloseTimer();
    pointerInsidePanelRef.current = false;
    setOpenPanel(null);
  }

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-rule bg-background"
    >
      <div className="mx-auto flex min-h-14 w-full max-w-5xl items-center justify-between gap-2 px-3 py-1.5 sm:px-6 lg:min-h-12 lg:px-8">
        <div className="flex min-w-0 items-center gap-3 lg:gap-5">
          {isHome ? (
            <Link
              href="/papers"
              className="inline-flex min-h-11 items-center rounded-control px-2 text-sm font-medium whitespace-nowrap text-ink transition-colors hover:bg-surface-subtle lg:hidden"
            >
              Papers
            </Link>
          ) : (
            <Link
              href="/"
              className="inline-flex min-h-11 shrink-0 items-center rounded-control pr-1 text-sm font-semibold tracking-tight whitespace-nowrap text-ink transition-colors hover:text-ink-secondary lg:min-h-9"
            >
              {SITE_NAME}
            </Link>
          )}
          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const active = isCurrentPath(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={NavLinkClass(active)}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
          <button
            ref={searchButtonRef}
            type="button"
            onClick={toggleSearch}
            onPointerEnter={handleSearchButtonPointerEnter}
            onPointerLeave={handleSearchButtonPointerLeave}
            aria-label={searchOpen ? "Close search" : "Search archive"}
            title={searchOpen ? "Close search" : "Search archive"}
            aria-expanded={searchOpen}
            aria-controls="header-search-panel"
            className="group inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-control focus-visible:outline-offset-0"
          >
            <span
              aria-hidden="true"
              className={`inline-flex h-9 w-9 items-center justify-center rounded-control border text-ink transition-colors ${
                searchOpen
                  ? "border-ink bg-surface-subtle"
                  : "border-rule-strong bg-surface group-hover:border-ink group-hover:bg-surface-subtle"
              }`}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            </span>
          </button>

          <ThemeToggle />

          <button
            ref={menuButtonRef}
            type="button"
            onClick={toggleMenu}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-menu"
            className="ml-0.5 inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-control border border-rule-strong bg-surface px-2.5 text-xs font-medium whitespace-nowrap text-ink transition-colors hover:border-ink hover:bg-surface-subtle lg:hidden"
          >
            <svg
              aria-hidden="true"
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            >
              {menuOpen ? (
                <>
                  <path d="M3 3l10 10" />
                  <path d="M13 3L3 13" />
                </>
              ) : (
                <>
                  <path d="M2 4h12" />
                  <path d="M2 8h12" />
                  <path d="M2 12h12" />
                </>
              )}
            </svg>
            <span>{menuOpen ? "Close" : "Menu"}</span>
          </button>
        </div>
      </div>

      {searchOpen && (
        <div
          ref={searchPanelRef}
          onPointerEnter={handleSearchPanelPointerEnter}
          onPointerLeave={handleSearchPanelPointerLeave}
          onBlurCapture={handleSearchPanelBlurCapture}
          className="search-panel-enter"
        >
          <HeaderSearchPanel
            id="header-search-panel"
            onClose={closeSearchPanel}
            autoFocusInput
          />
        </div>
      )}

      {menuOpen && (
        <nav
          id="mobile-nav-menu"
          aria-label="Mobile navigation"
          className="border-t border-rule bg-surface lg:hidden"
        >
          <ul className="mx-auto flex w-full max-w-5xl flex-col divide-y divide-rule px-3 sm:px-6">
            {MOBILE_MENU_ITEMS.map((item) => {
              const active = !item.external && isCurrentPath(pathname, item.href);

              return (
                <li key={item.label}>
                  {item.external ? (
                    <a
                      href={item.href}
                      onClick={closePanel}
                      className="flex min-h-11 items-center justify-between px-2 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-surface-subtle"
                    >
                      <span>{item.label}</span>
                      <span className="text-xs text-ink-muted">Email</span>
                    </a>
                  ) : (
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={closePanel}
                      className={
                        active
                          ? "flex min-h-11 items-center justify-between bg-surface-subtle px-2 py-2.5 text-sm font-semibold text-ink"
                          : "flex min-h-11 items-center justify-between px-2 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-surface-subtle"
                      }
                    >
                      <span>{item.label}</span>
                      {active && (
                        <span className="text-xs font-medium text-highlight-text">
                          Current
                        </span>
                      )}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
