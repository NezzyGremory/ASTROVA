import type { AvatarConfig } from "@/types/api";
import { avatarLook } from "@/features/three/avatarLook";

const starterAvatar: AvatarConfig = {
  presentation: "explorer",
  hair: "hair-comet",
  outfit: "outfit-starter",
  shoes: "shoes-starter",
  accessory: "accessory-none",
};

const INK = "#2A1458";
const SKIN_SHADE = "#E39A6B";
const BAG = "#FF4FB4";
const line = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const shade = { fill: INK, opacity: 0.13 } as const;

// Anggota badan dengan garis tepi tebal: garis tinta di bawah, warna isi di atas.
function Limb({ d, color, width }: { d: string; color: string; width: number }) {
  return <>
    <path d={d} fill="none" stroke={INK} strokeLinecap="round" strokeWidth={width + 8} />
    <path d={d} fill="none" stroke={color} strokeLinecap="round" strokeWidth={width} />
  </>;
}

// Penjelajah ASTROVA: kartun 2D vektor dengan bayangan dua tingkat. Tajam di layar apa pun dan sangat ringan.
// Buatan sendiri, belum aset final: ilustrator dapat menggantinya tanpa mengubah props.
export default function AvatarPreview({ config = starterAvatar }: { config?: AvatarConfig; staticView?: boolean }) {
  const look = avatarLook(config);
  const girl = config.presentation === "explorerine";
  const { outfit, shoes } = look;
  return (
    <div className="avatar-stage">
      <svg className="avatar-fig" role="img" viewBox="0 -12 240 332" aria-label="Karakter penjelajah ASTROVA dengan pakaian yang dipilih">
        <ellipse cx="120" cy="307" rx="62" ry="8" fill={INK} opacity=".16" />

        {girl && <path d="M52 96C32 160 38 206 70 216H170C202 206 208 160 188 96Z" fill={look.hair} {...line} />}

        <g className="av-body">
          <rect x="68" y="182" width="104" height="76" rx="22" fill={BAG} {...line} />
          <Limb color={look.pants} d="M104 258V284" width={22} />
          <Limb color={look.pants} d="M136 258V284" width={22} />
          {[82, 122].map((x) => <g key={x}>
            <rect x={x} y="282" width="38" height="22" rx="11" fill={shoes.body} {...line} />
            <rect x={x + 4} y="297" width="30" height="5" rx="2.5" fill={shoes.sole} />
            <path d={`M${x + 20} 288H${x + 32}M${x + 20} 293H${x + 30}`} stroke={shoes.sole} strokeLinecap="round" strokeWidth="2.4" />
          </g>)}

          <path d="M106 156H134V186H106Z" fill={look.skin} {...line} />
          <Limb color={outfit.body} d="M92 196C78 210 72 224 70 236" width={19} />
          <path d="M88 188C88 180 102 177 120 177C138 177 152 180 152 188L158 252C158 260 150 264 140 264H100C90 264 82 260 82 252Z" fill={outfit.body} {...line} />
          <path d="M136 180C148 182 152 188 154 214L158 252C158 260 150 264 140 264H128C138 240 140 206 136 180Z" {...shade} />
          {config.outfit === "outfit-starter" && <>
            <rect x="118" y="186" width="5" height="76" rx="2.5" fill={outfit.trim} />
            <path d="M102 202L105 210L113 213L105 216L102 224L99 216L91 213L99 210Z" fill="#FFD93D" stroke={INK} strokeLinejoin="round" strokeWidth="2.2" />
          </>}
          {config.outfit === "outfit-garden" && <path d="M92 220C94 204 110 202 114 204C114 218 104 226 92 220Z" fill={outfit.trim} stroke={INK} strokeLinejoin="round" strokeWidth="2.5" />}
          {config.outfit === "outfit-lab" && <>
            <path d="M104 178L120 216L136 178Z" fill={outfit.trim} stroke={INK} strokeLinejoin="round" strokeWidth="3" />
            <rect x="92" y="226" width="22" height="16" rx="4" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
            <rect x="99" y="220" width="4" height="12" rx="2" fill="#FF4FB4" />
          </>}
          <path d="M99 181Q92 196 86 216M141 181Q148 196 154 216" fill="none" stroke={BAG} strokeLinecap="round" strokeWidth="9" />
          <path d="M99 181Q92 196 86 216M141 181Q148 196 154 216" fill="none" stroke={INK} strokeLinecap="round" strokeWidth="1.6" opacity=".5" />
          <ellipse cx="120" cy="180" rx="22" ry="7" fill={outfit.trim} {...line} strokeWidth={3} />
          <circle cx="70" cy="238" r="10" fill={look.skin} {...line} strokeWidth={3.5} />

          <g className="av-wave">
            <Limb color={outfit.body} d="M148 196C162 210 168 224 170 236" width={19} />
            <circle cx="170" cy="239" r="10" fill={look.skin} {...line} strokeWidth={3.5} />
          </g>
        </g>

        <g className="av-head">
          <circle cx="57" cy="114" r="11" fill={look.skin} {...line} />
          <circle cx="183" cy="114" r="11" fill={look.skin} {...line} />
          <circle cx="57" cy="115" r="4.5" fill={SKIN_SHADE} opacity=".7" />
          <circle cx="183" cy="115" r="4.5" fill={SKIN_SHADE} opacity=".7" />
          {config.hair === "hair-puff" && <>
            <circle cx="64" cy="56" r="24" fill={look.hair} {...line} />
            <circle cx="176" cy="56" r="24" fill={look.hair} {...line} />
            <path d="M72 76L82 70M168 76L158 70" stroke={BAG} strokeLinecap="round" strokeWidth="7" />
          </>}
          <path d="M56 100C56 60 84 46 120 46C156 46 184 60 184 100C184 136 160 168 120 170C80 168 56 136 56 100Z" fill={look.skin} {...line} />
          <path d="M184 100C184 136 160 168 120 170C152 160 170 132 172 96Z" {...shade} />

          <circle cx="87" cy="127" r="1.7" fill={SKIN_SHADE} />
          <circle cx="94" cy="131" r="1.7" fill={SKIN_SHADE} />
          <circle cx="146" cy="131" r="1.7" fill={SKIN_SHADE} />
          <circle cx="153" cy="127" r="1.7" fill={SKIN_SHADE} />
          <ellipse cx="80" cy="136" rx="11" ry="7" fill="#FF7FB8" opacity=".55" />
          <ellipse cx="160" cy="136" rx="10" ry="6" fill="#FF7FB8" opacity=".5" />

          <g className="av-eyes">
            {[96, 144].map((x) => <g key={x}>
              <ellipse cx={x} cy="112" rx="12.5" ry="15.5" fill="#FFFFFF" stroke={INK} strokeWidth="3.4" />
              <ellipse cx={x + 0.5} cy="114" rx="7.8" ry="10.4" fill={INK} />
              <circle cx={x + 3.6} cy="109" r="3.2" fill="#FFFFFF" />
              <circle cx={x - 2.4} cy="118" r="1.6" fill="#FFFFFF" />
            </g>)}
          </g>
          {girl && <path d="M80 104L74 98M160 104L166 98" stroke={INK} strokeLinecap="round" strokeWidth="3.4" />}
          <path d="M84 82Q96 74 108 80M132 80Q144 74 156 82" fill="none" stroke={look.hair} strokeLinecap="round" strokeWidth="5" />
          <path d="M118 128Q121 132 124 129" fill="none" stroke={SKIN_SHADE} strokeLinecap="round" strokeWidth="3" />
          <path d="M107 141Q121 161 135 141Q121 146 107 141Z" fill="#7A1F3D" {...line} strokeWidth={3.2} />
          <path d="M114 151Q121 147 128 151Q121 158 114 151Z" fill="#FF7A9C" />
          

          {config.hair === "hair-comet" && <>
            <path d="M116 42C108 20 128 4 164 2C154 14 160 26 148 40Z" fill={look.hair} {...line} />
            <path d="M54 100C46 54 86 36 122 36C160 36 192 56 186 100C180 84 170 74 156 70C150 82 136 88 122 84C112 88 96 84 90 76C74 80 62 88 54 100Z" fill={look.hair} {...line} />
            <path d="M100 52Q114 44 130 46M142 52Q158 56 168 68" fill="none" stroke={INK} strokeLinecap="round" strokeWidth="2.2" opacity=".35" />
          </>}
          {config.hair === "hair-orbit" && <>
            <path d="M54 102C46 52 90 34 120 34C152 34 194 52 186 102C176 82 150 72 120 72C90 72 64 82 54 102Z" fill={look.hair} {...line} />
            <path d="M96 48Q112 40 130 42M70 62Q80 54 92 52" fill="none" stroke={INK} strokeLinecap="round" strokeWidth="2.2" opacity=".35" />
            <ellipse cx="120" cy="56" rx="76" ry="13" fill="none" stroke={BAG} strokeWidth="6" transform="rotate(-8 120 56)" />
            <circle cx="195" cy="45" r="7" fill="#FFD93D" {...line} strokeWidth={3} />
          </>}
          {config.hair === "hair-puff" && <>
            <path d="M56 100C50 58 90 44 120 44C152 44 190 58 184 100C174 84 154 74 120 74C90 74 66 84 56 100Z" fill={look.hair} {...line} />
            <path d="M98 56Q112 48 128 50" fill="none" stroke={INK} strokeLinecap="round" strokeWidth="2.2" opacity=".35" />
          </>}
          {girl && <>
            <path d="M56 98C50 122 54 148 68 162C68 140 70 118 76 98Z" fill={look.hair} {...line} />
            <path d="M184 98C190 122 186 148 172 162C172 140 170 118 164 98Z" fill={look.hair} {...line} />
          </>}
          <path d="M76 66Q96 50 122 48" fill="none" opacity=".28" stroke="#FFFFFF" strokeLinecap="round" strokeWidth="6" />

          {config.accessory === "kacamata-lab" && <>
            <path d="M58 112H76M164 112H182" stroke={INK} strokeLinecap="round" strokeWidth="5" />
            <circle cx="96" cy="113" r="21" fill="#C4EFFF" fillOpacity=".38" stroke={INK} strokeWidth="5" />
            <circle cx="144" cy="113" r="21" fill="#C4EFFF" fillOpacity=".38" stroke={INK} strokeWidth="5" />
            <path d="M117 113H123" stroke={INK} strokeWidth="5" />
            <path d="M84 104Q90 98 98 98" fill="none" opacity=".7" stroke="#FFFFFF" strokeLinecap="round" strokeWidth="3.5" />
          </>}
          {config.accessory === "topi-penjelajah" && <>
            <path d="M68 62C68 14 172 14 172 62Z" fill="#FFD93D" {...line} />
            <path d="M69 52Q120 68 171 52L172 62Q120 78 68 62Z" fill={BAG} {...line} strokeWidth={3} />
            <ellipse cx="120" cy="64" rx="90" ry="16" fill="#FFD93D" {...line} />
            <path d="M92 36Q106 26 124 26" fill="none" opacity=".5" stroke="#FFFFFF" strokeLinecap="round" strokeWidth="6" />
          </>}
        </g>
      </svg>
    </div>
  );
}
