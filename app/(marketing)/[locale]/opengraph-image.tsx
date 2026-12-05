import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/seo";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#080c14",
          backgroundImage:
            "radial-gradient(circle at 12% 20%, rgba(249, 115, 22, 0.22), transparent 38%), radial-gradient(circle at 88% 82%, rgba(16, 185, 129, 0.16), transparent 42%), linear-gradient(135deg, #0A0F1D 0%, #060910 100%)",
          color: "#ffffff",
          padding: "56px 64px",
          fontFamily: "system-ui, -apple-system, sans-serif",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "6px",
            background:
              "linear-gradient(90deg, #F97316 0%, #F59E0B 50%, #10B981 100%)",
          }}
        />

        {/* Top Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              backgroundColor: "rgba(255, 255, 255, 0.08)",
              border: "1px solid rgba(255, 255, 255, 0.15)",
              borderRadius: "9999px",
              padding: "10px 24px",
            }}
          >
            <div
              style={{
                width: "12px",
                height: "12px",
                borderRadius: "50%",
                backgroundColor: "#F97316",
              }}
            />
            <span
              style={{
                fontSize: "22px",
                fontWeight: 800,
                letterSpacing: "0.04em",
                color: "#FFFFFF",
              }}
            >
              QUICKFIXMOBILE.IN
            </span>
            <span style={{ fontSize: "16px", color: "rgba(255,255,255,0.45)" }}>
              •
            </span>
            <span
              style={{
                fontSize: "16px",
                fontWeight: 600,
                color: "#FBBF24",
              }}
            >
              PUNE & PCMC
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              backgroundColor: "rgba(16, 185, 129, 0.16)",
              border: "1px solid rgba(16, 185, 129, 0.35)",
              borderRadius: "9999px",
              padding: "8px 20px",
              color: "#34D399",
              fontSize: "16px",
              fontWeight: 700,
            }}
          >
            <span>🛡️ 90-DAY WARRANTY • ZERO PASSCODE</span>
          </div>
        </div>

        {/* Main Hero Copy */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
            marginTop: "16px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              fontSize: "18px",
              color: "#FB923C",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            <span>📍 CENTRAL ESD-SAFE LAB: SADASHIV PETH, PUNE</span>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: "52px",
              fontWeight: 900,
              lineHeight: 1.12,
              letterSpacing: "-0.02em",
            }}
          >
            <span>Doorstep Smartphone Pickup</span>
            <span style={{ color: "#FBBF24" }}>
              & Certified Lab Repair in Pune
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              backgroundColor: "rgba(249, 115, 22, 0.14)",
              border: "1px solid rgba(249, 115, 22, 0.35)",
              borderRadius: "14px",
              padding: "12px 24px",
              maxWidth: "840px",
            }}
          >
            <span style={{ fontSize: "24px" }}>⚡</span>
            <span
              style={{
                fontSize: "20px",
                fontWeight: 600,
                color: "#FEF3C7",
              }}
            >
              30-Min Express Pickup • Genuine OEM Parts • Same-Day Return
            </span>
          </div>
        </div>

        {/* Footer Strip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: "22px",
            borderTop: "1px solid rgba(255, 255, 255, 0.12)",
          }}
        >
          <div style={{ display: "flex", gap: "28px", alignItems: "center" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                fontSize: "16px",
                color: "rgba(255, 255, 255, 0.9)",
                fontWeight: 600,
              }}
            >
              <span>📱 Screen & Battery</span>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                fontSize: "16px",
                color: "rgba(255, 255, 255, 0.9)",
                fontWeight: 600,
              }}
            >
              <span>🔬 Chip-Level & Water Rescue</span>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                fontSize: "16px",
                color: "rgba(255, 255, 255, 0.9)",
                fontWeight: 600,
              }}
            >
              <span>⭐ 4.9/5 (1,450+ Pune Repairs)</span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              fontSize: "17px",
              fontWeight: 700,
              color: "#FB923C",
            }}
          >
            <span>📞 +91 83086 86454 • {siteConfig.domain}</span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
