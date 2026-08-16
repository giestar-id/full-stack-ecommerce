"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Menu } from "@/components/Menu";
import { Navbar } from "@/components/Navbar";
import { PageHero } from "@/components/PageHero";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import Script from "next/script";

// Add Midtrans snap to window type
declare global {
  interface Window {
    snap: any;
  }
}

export default function CheckoutPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { items, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();

  // Form State
  const [address, setAddress] = useState({
    recipient_name: "",
    phone: "",
    province: "",
    city: "",
    district: "",
    postal_code: "",
    detail_address: "",
  });

  // RajaOngkir Data
  const [provinces, setProvinces] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [selectedProvinceId, setSelectedProvinceId] = useState("");
  const [selectedCityId, setSelectedCityId] = useState("");

  // Shipping Cost Data
  const [couriers] = useState(["jne", "pos", "tiki"]);
  const [selectedCourier, setSelectedCourier] = useState("");
  const [shippingServices, setShippingServices] = useState<any[]>([]);
  const [selectedService, setSelectedService] = useState<any>(null);
  
  const [loadingProvinces, setLoadingProvinces] = useState(true);
  const [loadingCities, setLoadingCities] = useState(false);
  const [calculatingShipping, setCalculatingShipping] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);

  // Fetch Provinces on mount
  useEffect(() => {
    async function fetchProvinces() {
      try {
        const res = await fetch("/api/shipping/regions?type=province");
        if (res.ok) {
          const data = await res.json();
          setProvinces(data);
        }
      } catch (e) {
        console.error("Failed to fetch provinces", e);
      } finally {
        setLoadingProvinces(false);
      }
    }
    fetchProvinces();
  }, []);

  // Fetch Cities when province changes
  useEffect(() => {
    if (!selectedProvinceId) return;
    async function fetchCities() {
      setLoadingCities(true);
      try {
        const res = await fetch(`/api/shipping/regions?type=city&provinceId=${selectedProvinceId}`);
        if (res.ok) {
          const data = await res.json();
          setCities(data);
        }
      } catch (e) {
        console.error("Failed to fetch cities", e);
      } finally {
        setLoadingCities(false);
      }
    }
    fetchCities();
  }, [selectedProvinceId]);

  // Calculate Shipping when courier and city are selected
  const totalWeight = items.reduce((sum, item) => sum + (item.quantity * 1000), 0);
  useEffect(() => {
    if (!selectedCityId || !selectedCourier || items.length === 0) return;
    
    async function calculateCost() {
      setCalculatingShipping(true);
      setShippingServices([]);
      setSelectedService(null);
      try {
        const res = await fetch("/api/shipping/cost", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            destination: selectedCityId,
            weight: totalWeight,
            courier: selectedCourier
          })
        });

        if (res.ok) {
          const data = await res.json();
          if (data && data.costs) {
            setShippingServices(data.costs);
            if (data.costs.length > 0) {
              // auto-select cheapest
              const sorted = [...data.costs].sort((a, b) => a.cost[0].value - b.cost[0].value);
              setSelectedService(sorted[0]);
            }
          }
        }
      } catch (e) {
        console.error("Failed to calculate shipping", e);
      } finally {
        setCalculatingShipping(false);
      }
    }
    calculateCost();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCityId, selectedCourier, items.length, totalWeight]);

  const shippingCost = selectedService ? selectedService.cost[0].value : 0;
  const finalTotal = totalPrice + shippingCost;

  const handlePlaceOrder = async () => {
    if (!user) {
      alert("Please login to complete your order.");
      router.push("/auth/login?redirect=/checkout");
      return;
    }

    if (!selectedService) {
      alert("Please select a shipping method.");
      return;
    }

    setCheckingOut(true);

    try {
      const pName = provinces.find((p) => p.province_id === selectedProvinceId)?.province;
      const cName = cities.find((c) => c.city_id === selectedCityId)?.city_name;

      const fullAddress = {
        ...address,
        province: pName,
        city: cName,
      };

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          address: fullAddress,
          courier: {
            code: selectedCourier,
            service: selectedService.service,
          },
          shippingCost,
          subtotal: totalPrice,
          total: finalTotal,
          items,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to checkout");
      }

      // Open Midtrans Snap
      window.snap.pay(data.token, {
        onSuccess: function (result: any) {
          clearCart();
          router.push("/user/orders");
        },
        onPending: function (result: any) {
          clearCart();
          router.push("/user/orders");
        },
        onError: function (result: any) {
          alert("Payment failed!");
          setCheckingOut(false);
        },
        onClose: function () {
          // If user closed the popup without finishing, order is created as pending.
          clearCart();
          router.push("/user/orders");
        },
      });

    } catch (e: any) {
      console.error(e);
      alert("Checkout error: " + e.message);
      setCheckingOut(false);
    }
  };

  return (
    <>
      <Script
        src={process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === "true" ? "https://app.midtrans.com/snap/snap.js" : "https://app.sandbox.midtrans.com/snap/snap.js"}
        data-client-key={process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY}
        strategy="lazyOnload"
      />
      <main style={{ padding: 0 }}>
        <Navbar onOpenMenu={() => setMenuOpen(true)} />

        <PageHero
          lines={["Almost", "there"]}
          tagline="One last step to complete your order"
          img="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1920&h=1080&fit=crop"
        >
          <div
            style={{
              display: "flex",
              gap: "2rem",
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <span
                style={{
                  fontSize: "1.5rem",
                  fontWeight: 500,
                  lineHeight: 1,
                }}
              >
                {items.length}
              </span>
              <span
                style={{
                  fontSize: "0.65rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  opacity: 0.7,
                }}
              >
                Items
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <span
                style={{
                  fontSize: "1.5rem",
                  fontWeight: 500,
                  lineHeight: 1,
                }}
              >
                Rp {finalTotal.toLocaleString("id-ID")}
              </span>
              <span
                style={{
                  fontSize: "0.65rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  opacity: 0.7,
                }}
              >
                Total
              </span>
            </div>
          </div>
        </PageHero>

        <div
          className="checkout-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "1fr",
            gap: "2rem",
            maxWidth: "64rem",
            margin: "0 auto",
            padding: "3rem 1.5rem 5rem",
          }}
        >
          {/* Order summary */}
          <div>
            <div
              style={{
                fontSize: "0.75rem",
                fontWeight: 500,
                textTransform: "uppercase",
                letterSpacing: "0.2em",
                color: "var(--ink-soft)",
                marginBottom: "1.5rem",
              }}
            >
              Order Summary
            </div>

            {items.length === 0 ? (
              <div
                style={{
                  padding: "3rem 1rem",
                  textAlign: "center",
                  color: "var(--ink-soft)",
                  borderRadius: "var(--radius-card)",
                  background: "var(--surface)",
                }}
              >
                <p>Your cart is empty</p>
                <Link
                  href="/products"
                  className="pill solid"
                  style={{
                    display: "inline-flex",
                    marginTop: "1rem",
                    textDecoration: "none",
                  }}
                >
                  Shop now
                </Link>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {items.map((item) => (
                  <div
                    key={`${item.id}-${item.size}-${item.color}`}
                    style={{
                      display: "flex",
                      gap: "1rem",
                      padding: "1rem",
                      borderRadius: "var(--radius-card)",
                      background: "var(--surface)",
                    }}
                  >
                    <img
                      src={item.img}
                      alt={item.name}
                      style={{
                        width: "4rem",
                        height: "4rem",
                        borderRadius: "0.75rem",
                        objectFit: "cover",
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 500, fontSize: "0.9rem" }}>
                        {item.name}
                      </div>
                      <div
                        style={{
                          fontSize: "0.7rem",
                          color: "var(--ink-soft)",
                          marginTop: "0.25rem",
                        }}
                      >
                        {item.size}
                        {item.color ? ` / ${item.color}` : ""} &times;{" "}
                        {item.quantity}
                      </div>
                      <div
                        style={{
                          fontWeight: 500,
                          fontSize: "0.85rem",
                          marginTop: "0.25rem",
                        }}
                      >
                        Rp {(item.price * item.quantity).toLocaleString("id-ID")}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Checkout form */}
          <div>
            <div
              style={{
                fontSize: "0.75rem",
                fontWeight: 500,
                textTransform: "uppercase",
                letterSpacing: "0.2em",
                color: "var(--ink-soft)",
                marginBottom: "1.5rem",
              }}
            >
              Shipping Details
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div className="field">
                <label>Recipient Name</label>
                <input 
                  type="text" 
                  value={address.recipient_name}
                  onChange={(e) => setAddress({...address, recipient_name: e.target.value})}
                  placeholder="Alex Rivera" 
                />
              </div>
              <div className="field">
                <label>Phone Number</label>
                <input 
                  type="text" 
                  value={address.phone}
                  onChange={(e) => setAddress({...address, phone: e.target.value})}
                  placeholder="0812..." 
                />
              </div>
              <div className="field-row">
                <div className="field" style={{ flex: 1 }}>
                  <label>Province</label>
                  <select 
                    disabled={loadingProvinces}
                    value={selectedProvinceId}
                    onChange={(e) => {
                      setSelectedProvinceId(e.target.value);
                      setSelectedCityId("");
                    }}
                    style={{
                      width: "100%",
                      borderRadius: "0.75rem",
                      border: "1px solid var(--hairline)",
                      background: "var(--background)",
                      padding: "0.75rem 1rem",
                      fontSize: "0.875rem",
                      fontFamily: "inherit",
                    }}
                  >
                    <option value="">Select Province</option>
                    {provinces.map((p: any) => (
                      <option key={p.province_id} value={p.province_id}>
                        {p.province}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field" style={{ flex: 1 }}>
                  <label>City</label>
                  <select 
                    disabled={loadingCities || !selectedProvinceId}
                    value={selectedCityId}
                    onChange={(e) => setSelectedCityId(e.target.value)}
                    style={{
                      width: "100%",
                      borderRadius: "0.75rem",
                      border: "1px solid var(--hairline)",
                      background: "var(--background)",
                      padding: "0.75rem 1rem",
                      fontSize: "0.875rem",
                      fontFamily: "inherit",
                    }}
                  >
                    <option value="">Select City</option>
                    {cities.map((c: any) => (
                      <option key={c.city_id} value={c.city_id}>
                        {c.type} {c.city_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="field-row">
                <div className="field" style={{ flex: 1 }}>
                  <label>District</label>
                  <input 
                    type="text" 
                    value={address.district}
                    onChange={(e) => setAddress({...address, district: e.target.value})}
                    placeholder="Kebon Jeruk" 
                  />
                </div>
                <div className="field" style={{ flex: 1 }}>
                  <label>Postal Code</label>
                  <input 
                    type="text" 
                    value={address.postal_code}
                    onChange={(e) => setAddress({...address, postal_code: e.target.value})}
                    placeholder="11530" 
                  />
                </div>
              </div>

              <div className="field">
                <label>Detail Address</label>
                <textarea 
                  rows={2} 
                  value={address.detail_address}
                  onChange={(e) => setAddress({...address, detail_address: e.target.value})}
                  placeholder="Jl. Panjang No. 8"
                ></textarea>
              </div>

              <div
                style={{
                  borderTop: "1px solid var(--hairline)",
                  paddingTop: "1.5rem",
                  marginTop: "0.5rem",
                }}
              >
                <div
                  style={{
                    fontSize: "0.65rem",
                    fontWeight: 500,
                    textTransform: "uppercase",
                    letterSpacing: "0.18em",
                    color: "var(--ink-soft)",
                    marginBottom: "0.75rem",
                  }}
                >
                  Shipping Courier
                </div>
                
                <div className="field">
                  <select 
                    value={selectedCourier}
                    onChange={(e) => setSelectedCourier(e.target.value)}
                    disabled={!selectedCityId}
                    style={{
                      width: "100%",
                      borderRadius: "0.75rem",
                      border: "1px solid var(--hairline)",
                      background: "var(--background)",
                      padding: "0.75rem 1rem",
                      fontSize: "0.875rem",
                      fontFamily: "inherit",
                      textTransform: "uppercase"
                    }}
                  >
                    <option value="">Select Courier</option>
                    {couriers.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                
                {calculatingShipping && <p style={{ fontSize: "0.8rem", color: "var(--ink-soft)", marginTop: "0.5rem" }}>Calculating shipping...</p>}

                {shippingServices.length > 0 && (
                   <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginTop: "1rem" }}>
                    {shippingServices.map((svc: any, idx: number) => (
                      <div
                        key={idx}
                        onClick={() => setSelectedService(svc)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: "0.75rem 1rem",
                          borderRadius: "0.75rem",
                          border: `1px solid ${selectedService?.service === svc.service ? "var(--ink)" : "var(--hairline)"}`,
                          background: selectedService?.service === svc.service ? "rgba(0,0,0,0.03)" : "var(--background)",
                          cursor: "pointer",
                          fontSize: "0.85rem",
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 500 }}>{svc.service}</div>
                          <div style={{ fontSize: "0.7rem", color: "var(--ink-soft)" }}>{svc.description} ({svc.cost[0].etd} days)</div>
                        </div>
                        <div style={{ fontWeight: 500, color: "var(--brand)" }}>
                          Rp {svc.cost[0].value.toLocaleString("id-ID")}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div
                style={{
                  borderTop: "1px solid var(--hairline)",
                  paddingTop: "1.5rem",
                  marginTop: "1.5rem",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: "0.5rem" }}>
                  <span style={{ color: "var(--ink-soft)" }}>Subtotal</span>
                  <span style={{ fontWeight: 500 }}>Rp {totalPrice.toLocaleString("id-ID")}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: "1rem" }}>
                  <span style={{ color: "var(--ink-soft)" }}>Shipping Cost</span>
                  <span style={{ fontWeight: 500 }}>Rp {shippingCost.toLocaleString("id-ID")}</span>
                </div>
                
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "1.125rem",
                    fontWeight: 600,
                    paddingTop: "1rem",
                    borderTop: "1px solid var(--hairline)",
                  }}
                >
                  <span>Total</span>
                  <span style={{ color: "var(--brand)" }}>Rp {finalTotal.toLocaleString("id-ID")}</span>
                </div>

                {!user && (
                   <p style={{ fontSize: "0.8rem", color: "red", marginTop: "1rem", textAlign: "center" }}>
                     You must be logged in to checkout.
                   </p>
                )}
                
                <button
                  className="pill solid"
                  onClick={handlePlaceOrder}
                  disabled={items.length === 0 || !selectedService || checkingOut}
                  style={{
                    width: "100%",
                    justifyContent: "center",
                    marginTop: "1rem",
                    opacity: (items.length === 0 || !selectedService || checkingOut) ? 0.5 : 1,
                    cursor: (items.length === 0 || !selectedService || checkingOut) ? "default" : "pointer",
                  }}
                >
                  {checkingOut ? "Processing..." : "Pay with Midtrans"}
                </button>
              </div>
            </div>
          </div>
        </div>

        <Footer />
      </main>

      <Menu
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
      />
    </>
  );
}
