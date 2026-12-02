import { DEFAULT_OUTFIT_ID, SHOP_OUTFITS } from "../game/shop";
import { useGameStore } from "../game/store";

export function MarketShop() {
  const credits = useGameStore((state) => state.credits);
  const ownedOutfitIds = useGameStore((state) => state.ownedOutfitIds);
  const equippedOutfitId = useGameStore((state) => state.equippedOutfitId);
  const buyOutfit = useGameStore((state) => state.buyOutfit);
  const equipOutfit = useGameStore((state) => state.equipOutfit);
  const closeMarketShop = useGameStore((state) => state.closeMarketShop);

  return (
    <div className="market-overlay" data-ui role="dialog" aria-modal="true" aria-labelledby="market-title">
      <section className="market-panel">
        <header className="market-header">
          <div>
            <span className="eyebrow">LANTERNWICK · MARKET STREET</span>
            <h2 id="market-title">Theo's Outfit Shop</h2>
            <p>Pick a look for your next trip around the region.</p>
          </div>
          <button className="market-close" onClick={closeMarketShop} aria-label="Close shop">×</button>
        </header>
        <div className="market-wallet">YOUR CREDITS <strong>{credits}</strong></div>
        <div className="market-items">
          <article className="market-item">
            <div className="outfit-swatch default-swatch"><span /></div>
            <div className="market-item-copy">
              <strong>Everyday Traveller</strong>
              <small>Your original outfit · Always owned</small>
            </div>
            <button className="market-action" disabled={equippedOutfitId === DEFAULT_OUTFIT_ID} onClick={() => equipOutfit(DEFAULT_OUTFIT_ID)}>
              {equippedOutfitId === DEFAULT_OUTFIT_ID ? "EQUIPPED" : "EQUIP"}
            </button>
          </article>
          {SHOP_OUTFITS.map((outfit) => {
            const owned = ownedOutfitIds.includes(outfit.id);
            const equipped = equippedOutfitId === outfit.id;
            const canAfford = credits >= outfit.price;
            return (
              <article className="market-item" key={outfit.id}>
                <div className="outfit-swatch" style={{ background: outfit.color }}>
                  <span style={{ background: outfit.accent }} />
                </div>
                <div className="market-item-copy">
                  <strong>{outfit.name}</strong>
                  <small>{outfit.description}</small>
                  <small className="market-price">{outfit.price} credits</small>
                </div>
                <button className="market-action" disabled={equipped || (!owned && !canAfford)} onClick={() => owned ? equipOutfit(outfit.id) : buyOutfit(outfit.id)}>
                  {equipped ? "EQUIPPED" : owned ? "EQUIP" : canAfford ? "BUY" : "NEED CREDITS"}
                </button>
              </article>
            );
          })}
        </div>
        <p className="market-note">Purchased outfits are saved in this browser and can be changed here anytime.</p>
      </section>
    </div>
  );
}
