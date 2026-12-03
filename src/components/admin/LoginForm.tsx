"use client";
import { useActionState } from "react";
import { loginAction, type LoginState } from "@/app/(admin)/admin/actions";
import { btnPrimary, inputCls } from "./ui";

export function LoginForm({ configured }: { configured: boolean }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {});
  return (
    <form action={action} className="w-full max-w-sm space-y-4 rounded-2xl border border-line bg-panel/70 p-8">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-gold">Admin</p>
        <h1 className="mt-2 text-xl font-semibold">관리자 로그인</h1>
      </div>
      {!configured && (
        <p className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-200">
          ADMIN_PASSWORD / ADMIN_SESSION_SECRET 환경변수가 설정되지 않아 로그인할 수 없습니다.
        </p>
      )}
      <input name="password" type="password" autoComplete="current-password" required placeholder="비밀번호" className={inputCls} disabled={!configured} />
      {state.error && <p role="alert" className="text-sm text-red-300">{state.error}</p>}
      <button type="submit" disabled={pending || !configured} className={`${btnPrimary} w-full`}>{pending ? "확인 중…" : "로그인"}</button>
    </form>
  );
}
