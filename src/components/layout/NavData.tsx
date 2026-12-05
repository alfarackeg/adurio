"use client";

import { createContext, useContext, type ReactNode } from "react";

export type NavLine = { slug: string; name: string; blurb: string; color: string; image?: string };
export type NavTaste = { slug: string; name: string };
export type NavData = { lines: NavLine[]; tastes: NavTaste[] };

const Ctx = createContext<NavData>({ lines: [], tastes: [] });
export const NavDataProvider = ({ value, children }: { value: NavData; children: ReactNode }) => <Ctx.Provider value={value}>{children}</Ctx.Provider>;
export const useNavData = () => useContext(Ctx);
