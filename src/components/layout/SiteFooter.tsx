import Link from "next/link";
import { NAV_ITEMS } from "@/lib/nav";
import { getAllPostsResolved } from "@/lib/content-resolver";

export async function SiteFooter({ telegramId }: { telegramId: string }) {
  const latest = (await getAllPostsResolved()).slice(0, 5);
  return (
    <footer className="mt-24 border-t border-line bg-panel/60">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-4">
        <div>
          <p className="text-lg font-semibold">선물거래소</p>
          <p className="mt-3 text-sm leading-relaxed text-mist">
            해외선물·코인선물·나스닥선물·주식 레버리지에 대한 구조와 위험 정보를 정리하는 정보 플랫폼입니다.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold text-gold">시장 안내</p>
          <ul className="mt-3 space-y-2 text-sm text-mist">
            {NAV_ITEMS.filter((n) => n.href !== "/blogs/").map((n) => (
              <li key={n.href}><Link className="hover:text-white" href={n.href}>{n.label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold text-gold">리서치</p>
          <ul className="mt-3 space-y-2 text-sm text-mist">
            {latest.map((p) => (
              <li key={p.slug}><Link className="hover:text-white" href={`/blogs/${p.slug}/`}>{p.title.split(":")[0]}</Link></li>
            ))}
            <li><Link className="text-gold hover:underline" href="/blogs/">전체 글 보기</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold text-gold">상담</p>
          <p className="mt-3 text-sm text-mist">텔레그램 상담 문의</p>
          <a href={`https://t.me/${telegramId}`} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm text-emerald-300 hover:underline">
            @{telegramId}
          </a>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-6xl px-5 py-6 text-xs leading-relaxed text-mist/80">
          본 사이트의 모든 콘텐츠는 정보 제공을 목적으로 하며 투자 권유나 수익 보장을 의미하지 않습니다. 선물·레버리지 거래는 투자 원금을 초과하는 손실이 발생할 수 있습니다.
          미등록·비인가 업체의 서비스는 법적 보호를 받기 어렵습니다. 모든 투자 판단과 책임은 이용자 본인에게 있습니다.
        </p>
      </div>
    </footer>
  );
}
