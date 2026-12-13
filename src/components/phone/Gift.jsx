import { shopOutfits } from "../../data/outfits.js";

// 「선물하기」 앱: 소율이에게 옷을 선물한다 (선물하면 다음 장면부터 그 옷을 입는다)
// onGift 가 없으면(카톡·전화 장면 중 등) 둘러보기만 할 수 있다
// items: 지금 선물할 수 있는 옷 (App 이 정한다. 없으면 모든 옷)
export default function GiftApp({ gifted, wearing, items = shopOutfits(), onGift, onBack }) {

  return (
    <div className="ios-app list gift">
      <div className="list-head">
        <button className="back" onClick={onBack}>‹ 홈</button>
        <h2>선물하기</h2>
      </div>
      <p className="gift-to">🎁 받는 사람: 소율♡</p>

      <div className="gift-list">
        {items.map((o) => {
          const sent = gifted.includes(o.id);
          return (
            <div key={o.id} className="gift-card">
              <img src={`/outfits/${o.id}.png`} alt="" />
              <div className="gift-info">
                <b>{o.name}</b>
                <small>{o.desc}</small>
                <button disabled={!onGift || (sent && wearing === o.id)} onClick={() => onGift(o.id)}>
                  {!sent ? "선물하기" : wearing === o.id ? "입는 중" : "이 옷 입어 줘"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {!onGift && <p className="gift-note">지금은 선물을 보낼 수 없어요.</p>}
      <p className="gift-note">옷은 계속 늘어날 예정이에요.</p>
    </div>
  );
}
