"use client";

export function Facilities() {
  return (
    <section className="facilities" id="facilities">
      <div className="facilities-grid">
        <div className="fac-intro">
          <div
            className="fac-icon inview"
            data-inview-scale="0.85"
          >
            <img
              src="https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=400&h=400&fit=crop"
              alt="Our boutique"
              loading="lazy"
            />
          </div>
          <h2 className="fac-title">
            <span className="clip">
              <span>Shop Our</span>
            </span>
            <span className="clip">
              <span>Premium</span>
            </span>
            <span className="clip">
              <span>Collection</span>
            </span>
          </h2>
          <p className="fac-body">
            Curated fashion and footwear designed for every occasion.
            Every piece is selected by our team of style experts.
          </p>
        </div>
        <div className="court-cards">
          <div
            className="court-card inview"
            data-inview-y="48"
          >
            <img
              src="https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&h=800&fit=crop"
              alt="Clothing category"
              loading="lazy"
            />
            <div className="court-cap clay">
              <div className="n">Clothing</div>
              <div className="d">
                Trendy apparel for every style and occasion.
              </div>
            </div>
          </div>
          <div
            className="court-card inview"
            data-inview-y="48"
            data-inview-delay="140"
          >
            <img
              src="https://images.unsplash.com/photo-1560343090-f0409e92791a?w=600&h=800&fit=crop"
              alt="Shoes category"
              loading="lazy"
            />
            <div className="court-cap blue">
              <div className="n">Shoes</div>
              <div className="d">
                Stylish footwear for every step of your day.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
