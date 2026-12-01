'use client'

import type {
  AvifOptions,
  Codec,
  CodecOptions,
  JpegOptions,
  JxlOptions,
  OxipngOptions,
  WebpOptions,
} from '@/lib/compress/settings'
import { AdvancedOptions, NumberOption, SelectOption, SliderOption, SwitchOption } from './option-fields'

type FormProps<T> = { options: T; onChange: (patch: Partial<T>) => void }

export function CodecOptionsForm({
  codec,
  options,
  onChange,
}: {
  codec: Codec
  options: CodecOptions
  onChange: <K extends keyof CodecOptions>(codec: K, patch: Partial<CodecOptions[K]>) => void
}) {
  switch (codec) {
    case 'mozjpeg':
      return <JpegForm options={options.mozjpeg} onChange={(patch) => onChange('mozjpeg', patch)} />
    case 'webp':
      return <WebpForm options={options.webp} onChange={(patch) => onChange('webp', patch)} />
    case 'avif':
      return <AvifForm options={options.avif} onChange={(patch) => onChange('avif', patch)} />
    case 'jxl':
      return <JxlForm options={options.jxl} onChange={(patch) => onChange('jxl', patch)} />
    case 'oxipng':
      return <OxipngForm options={options.oxipng} onChange={(patch) => onChange('oxipng', patch)} />
    case 'png':
      return <Note>옵션 없이 무손실 PNG로 빠르게 인코딩해요. 더 작게 만들려면 OxiPNG를 사용하세요.</Note>
    case 'qoi':
      return <Note>QOI는 옵션이 없는 빠른 무손실 형식이에요. 브라우저에서 바로 열리지 않을 수 있어요.</Note>
    case 'original':
      return <Note>원본 파일을 그대로 내려받아요. 리사이즈와 압축은 적용되지 않아요.</Note>
  }
}

function Note({ children }: { children: React.ReactNode }) {
  return <p className='text-sm font-normal text-muted-foreground'>{children}</p>
}

/* ───────────────────────── MozJPEG ───────────────────────── */

const JPEG_COLOR_SPACES = [
  { label: 'YCbCr', value: 3 },
  { label: 'RGB', value: 2 },
  { label: 'Grayscale', value: 1 },
]

const JPEG_QUANT_TABLES = [
  { label: 'JPEG Annex K', value: 0 },
  { label: 'Flat', value: 1 },
  { label: 'MSSIM 튜닝 (Kodak)', value: 2 },
  { label: 'ImageMagick', value: 3 },
  { label: 'PSNR-HVS-M 튜닝', value: 4 },
  { label: 'Klein et al.', value: 5 },
  { label: 'Watson et al.', value: 6 },
  { label: 'Ahumada et al.', value: 7 },
  { label: 'Peterson et al.', value: 8 },
]

function JpegForm({ options: o, onChange }: FormProps<JpegOptions>) {
  const isYCbCr = o.color_space === 3
  return (
    <>
      <SliderOption
        label='품질'
        value={o.quality}
        min={0}
        max={100}
        onValueChange={(quality) => onChange({ quality })}
      />
      <AdvancedOptions>
        <SelectOption
          label='색상 채널'
          value={o.color_space}
          items={JPEG_COLOR_SPACES}
          onValueChange={(color_space) => onChange({ color_space })}
        />
        {isYCbCr && (
          <SwitchOption
            label='크로마 자동 서브샘플링'
            checked={o.auto_subsample}
            onCheckedChange={(auto_subsample) => onChange({ auto_subsample })}
          />
        )}
        {isYCbCr && !o.auto_subsample && (
          <SliderOption
            label='크로마 서브샘플링'
            value={o.chroma_subsample}
            min={1}
            max={4}
            onValueChange={(chroma_subsample) => onChange({ chroma_subsample })}
          />
        )}
        {isYCbCr && (
          <SwitchOption
            label='크로마 품질 따로 지정'
            checked={o.separate_chroma_quality}
            onCheckedChange={(separate_chroma_quality) => onChange({ separate_chroma_quality })}
          />
        )}
        {isYCbCr && o.separate_chroma_quality && (
          <SliderOption
            label='크로마 품질'
            value={o.chroma_quality}
            min={0}
            max={100}
            onValueChange={(chroma_quality) => onChange({ chroma_quality })}
          />
        )}
        <SwitchOption
          label='베이스라인 (구형 디코더 호환)'
          checked={o.baseline}
          onCheckedChange={(baseline) => onChange({ baseline })}
        />
        {o.baseline ? (
          <SwitchOption
            label='허프만 테이블 최적화'
            checked={o.optimize_coding}
            onCheckedChange={(optimize_coding) => onChange({ optimize_coding })}
          />
        ) : (
          <SwitchOption
            label='프로그레시브 렌더링'
            checked={o.progressive}
            onCheckedChange={(progressive) => onChange({ progressive })}
          />
        )}
        <SwitchOption
          label='산술 부호화'
          description='더 작아지지만 지원하는 뷰어가 드물어요.'
          checked={o.arithmetic}
          onCheckedChange={(arithmetic) => onChange({ arithmetic })}
        />
        <SliderOption
          label='스무딩'
          value={o.smoothing}
          min={0}
          max={100}
          onValueChange={(smoothing) => onChange({ smoothing })}
        />
        <SelectOption
          label='양자화 테이블'
          value={o.quant_table}
          items={JPEG_QUANT_TABLES}
          onValueChange={(quant_table) => onChange({ quant_table })}
        />
        <SwitchOption
          label='트렐리스 멀티패스'
          checked={o.trellis_multipass}
          onCheckedChange={(trellis_multipass) => onChange({ trellis_multipass })}
        />
        <SwitchOption
          label='제로 블록 런 최적화'
          checked={o.trellis_opt_zero}
          onCheckedChange={(trellis_opt_zero) => onChange({ trellis_opt_zero })}
        />
        <SwitchOption
          label='트렐리스 후 테이블 최적화'
          checked={o.trellis_opt_table}
          onCheckedChange={(trellis_opt_table) => onChange({ trellis_opt_table })}
        />
        <SliderOption
          label='트렐리스 양자화 패스'
          value={o.trellis_loops}
          min={1}
          max={50}
          onValueChange={(trellis_loops) => onChange({ trellis_loops })}
        />
      </AdvancedOptions>
    </>
  )
}

/* ───────────────────────── WebP ───────────────────────── */

const WEBP_PREPROCESSING = [
  { label: '없음', value: 0 },
  { label: '세그먼트 스무딩', value: 1 },
  { label: '의사 난수 디더링', value: 2 },
]

const WEBP_ALPHA_FILTERING = [
  { label: '없음', value: 0 },
  { label: '빠르게', value: 1 },
  { label: '최상', value: 2 },
]

const flag = (value: boolean) => (value ? 1 : 0)

function WebpForm({ options: o, onChange }: FormProps<WebpOptions>) {
  const lossless = o.lossless === 1
  return (
    <>
      <SwitchOption label='무손실' checked={lossless} onCheckedChange={(v) => onChange({ lossless: flag(v) })} />

      {lossless ? (
        <>
          <SliderOption
            label='압축 노력'
            description='높을수록 느리지만 더 작아져요.'
            value={o.method}
            min={0}
            max={6}
            onValueChange={(method) => onChange({ method })}
          />
          <SliderOption
            label='압축 강도'
            value={o.quality}
            min={0}
            max={100}
            onValueChange={(quality) => onChange({ quality })}
          />
          <AdvancedOptions>
            <SliderOption
              label='약간의 손실 허용'
              description='0이면 완전 무손실이에요.'
              value={100 - o.near_lossless}
              min={0}
              max={100}
              onValueChange={(v) => onChange({ near_lossless: 100 - v })}
            />
            <SwitchOption
              label='이산 톤 이미지'
              description='일러스트·그래픽처럼 색이 단순한 이미지에 유리해요.'
              checked={o.image_hint === 3}
              onCheckedChange={(v) => onChange({ image_hint: v ? 3 : 0 })}
            />
            <SwitchOption
              label='델타 팔레트 (실험적)'
              checked={o.use_delta_palette === 1}
              onCheckedChange={(v) => onChange({ use_delta_palette: flag(v) })}
            />
            <SwitchOption
              label='투명 영역 RGB 보존'
              checked={o.exact === 1}
              onCheckedChange={(v) => onChange({ exact: flag(v) })}
            />
            <SwitchOption
              label='저메모리 모드'
              checked={o.low_memory === 1}
              onCheckedChange={(v) => onChange({ low_memory: flag(v) })}
            />
          </AdvancedOptions>
        </>
      ) : (
        <>
          <SliderOption
            label='품질'
            value={o.quality}
            min={0}
            max={100}
            onValueChange={(quality) => onChange({ quality })}
          />
          <AdvancedOptions>
            <SliderOption
              label='압축 노력'
              description='높을수록 느리지만 더 작아져요.'
              value={o.method}
              min={0}
              max={6}
              onValueChange={(method) => onChange({ method })}
            />
            <SwitchOption
              label='알파 채널 압축'
              checked={o.alpha_compression === 1}
              onCheckedChange={(v) => onChange({ alpha_compression: flag(v) })}
            />
            <SliderOption
              label='알파 품질'
              value={o.alpha_quality}
              min={0}
              max={100}
              onValueChange={(alpha_quality) => onChange({ alpha_quality })}
            />
            <SelectOption
              label='알파 필터링'
              value={o.alpha_filtering}
              items={WEBP_ALPHA_FILTERING}
              onValueChange={(alpha_filtering) => onChange({ alpha_filtering })}
            />
            <SwitchOption
              label='필터 강도 자동 조정'
              checked={o.autofilter === 1}
              onCheckedChange={(v) => onChange({ autofilter: flag(v) })}
            />
            {o.autofilter !== 1 && (
              <SliderOption
                label='필터 강도'
                value={o.filter_strength}
                min={0}
                max={100}
                onValueChange={(filter_strength) => onChange({ filter_strength })}
              />
            )}
            <SwitchOption
              label='강한 필터'
              checked={o.filter_type === 1}
              onCheckedChange={(v) => onChange({ filter_type: flag(v) })}
            />
            <SliderOption
              label='필터 샤프니스'
              value={o.filter_sharpness}
              min={0}
              max={7}
              onValueChange={(filter_sharpness) => onChange({ filter_sharpness })}
            />
            <SliderOption
              label='공간 노이즈 셰이핑'
              value={o.sns_strength}
              min={0}
              max={100}
              onValueChange={(sns_strength) => onChange({ sns_strength })}
            />
            <SelectOption
              label='전처리'
              value={o.preprocessing}
              items={WEBP_PREPROCESSING}
              onValueChange={(preprocessing) => onChange({ preprocessing })}
            />
            <SliderOption
              label='세그먼트 수'
              value={o.segments}
              min={1}
              max={4}
              onValueChange={(segments) => onChange({ segments })}
            />
            <SliderOption
              label='파티션 (2ⁿ)'
              value={o.partitions}
              min={0}
              max={3}
              onValueChange={(partitions) => onChange({ partitions })}
            />
            <SliderOption
              label='파티션 품질 저하 한도'
              value={o.partition_limit}
              min={0}
              max={100}
              onValueChange={(partition_limit) => onChange({ partition_limit })}
            />
            <SliderOption
              label='분석 패스'
              value={o.pass}
              min={1}
              max={10}
              onValueChange={(pass) => onChange({ pass })}
            />
            <NumberOption
              label='목표 용량 (bytes)'
              description='0이면 사용하지 않아요. 품질 대신 용량을 맞춰요.'
              value={o.target_size}
              min={0}
              onValueChange={(target_size) => onChange({ target_size })}
            />
            <NumberOption
              label='목표 PSNR (dB)'
              description='0이면 사용하지 않아요.'
              value={o.target_PSNR}
              min={0}
              max={99}
              step={0.1}
              onValueChange={(target_PSNR) => onChange({ target_PSNR })}
            />
            <SwitchOption
              label='Sharp YUV'
              description='느리지만 RGB→YUV 변환이 더 선명해요.'
              checked={o.use_sharp_yuv === 1}
              onCheckedChange={(v) => onChange({ use_sharp_yuv: flag(v) })}
            />
            <SwitchOption
              label='JPEG 용량 흉내내기'
              checked={o.emulate_jpeg_size === 1}
              onCheckedChange={(v) => onChange({ emulate_jpeg_size: flag(v) })}
            />
            <SwitchOption
              label='투명 영역 RGB 보존'
              checked={o.exact === 1}
              onCheckedChange={(v) => onChange({ exact: flag(v) })}
            />
            <SwitchOption
              label='저메모리 모드'
              checked={o.low_memory === 1}
              onCheckedChange={(v) => onChange({ low_memory: flag(v) })}
            />
          </AdvancedOptions>
        </>
      )}
    </>
  )
}

/* ───────────────────────── AVIF ───────────────────────── */

const AVIF_SUBSAMPLE = [
  { label: '4:0:0 (흑백)', value: 0 },
  { label: '4:2:0 (절반)', value: 1 },
  { label: '4:2:2 (가로 절반)', value: 2 },
  { label: '4:4:4 (전체)', value: 3 },
]

const AVIF_BIT_DEPTH = [
  { label: '8bit', value: 8 },
  { label: '10bit', value: 10 },
  { label: '12bit', value: 12 },
] as const

const AVIF_TUNE = [
  { label: '자동', value: 0 },
  { label: 'PSNR', value: 1 },
  { label: 'SSIM', value: 2 },
]

function AvifForm({ options: o, onChange }: FormProps<AvifOptions>) {
  const separateAlpha = o.qualityAlpha !== -1
  return (
    <>
      <SwitchOption label='무손실' checked={o.lossless} onCheckedChange={(lossless) => onChange({ lossless })} />
      {!o.lossless && (
        <SliderOption
          label='품질'
          value={o.quality}
          min={0}
          max={100}
          onValueChange={(quality) => onChange({ quality })}
        />
      )}
      <SliderOption
        label='압축 노력'
        description='높을수록 느리지만 더 작아져요.'
        value={10 - o.speed}
        min={0}
        max={10}
        onValueChange={(effort) => onChange({ speed: 10 - effort })}
      />
      <AdvancedOptions>
        {!o.lossless && (
          <SwitchOption
            label='알파 품질 따로 지정'
            checked={separateAlpha}
            onCheckedChange={(v) => onChange({ qualityAlpha: v ? o.quality : -1 })}
          />
        )}
        {!o.lossless && separateAlpha && (
          <SliderOption
            label='알파 품질'
            value={o.qualityAlpha}
            min={0}
            max={100}
            onValueChange={(qualityAlpha) => onChange({ qualityAlpha })}
          />
        )}
        {!o.lossless && (
          <SelectOption
            label='크로마 서브샘플링'
            value={o.subsample}
            items={AVIF_SUBSAMPLE}
            onValueChange={(subsample) => onChange({ subsample })}
          />
        )}
        <SelectOption
          label='비트 깊이'
          value={o.bitDepth}
          items={AVIF_BIT_DEPTH}
          onValueChange={(bitDepth) => onChange({ bitDepth })}
        />
        <SelectOption label='튜닝' value={o.tune} items={AVIF_TUNE} onValueChange={(tune) => onChange({ tune })} />
        <SwitchOption
          label='Sharp YUV'
          description='느리지만 RGB→YUV 변환이 더 선명해요.'
          checked={o.enableSharpYUV}
          onCheckedChange={(enableSharpYUV) => onChange({ enableSharpYUV })}
        />
        <SwitchOption
          label='크로마 델타 Q'
          checked={o.chromaDeltaQ}
          onCheckedChange={(chromaDeltaQ) => onChange({ chromaDeltaQ })}
        />
        <SliderOption
          label='노이즈 제거'
          value={o.denoiseLevel}
          min={0}
          max={50}
          onValueChange={(denoiseLevel) => onChange({ denoiseLevel })}
        />
        <SliderOption
          label='샤프니스'
          value={o.sharpness}
          min={0}
          max={7}
          onValueChange={(sharpness) => onChange({ sharpness })}
        />
        <SliderOption
          label='타일 행 (log₂)'
          value={o.tileRowsLog2}
          min={0}
          max={6}
          onValueChange={(tileRowsLog2) => onChange({ tileRowsLog2 })}
        />
        <SliderOption
          label='타일 열 (log₂)'
          value={o.tileColsLog2}
          min={0}
          max={6}
          onValueChange={(tileColsLog2) => onChange({ tileColsLog2 })}
        />
      </AdvancedOptions>
    </>
  )
}

/* ───────────────────────── JPEG XL ───────────────────────── */

const JXL_EPF = [
  { label: '자동', value: -1 },
  { label: '끄기', value: 0 },
  { label: '1단계', value: 1 },
  { label: '2단계', value: 2 },
  { label: '3단계', value: 3 },
]

function JxlForm({ options: o, onChange }: FormProps<JxlOptions>) {
  return (
    <>
      <SwitchOption label='무손실' checked={o.lossless} onCheckedChange={(lossless) => onChange({ lossless })} />
      {!o.lossless && (
        <SliderOption
          label='품질'
          value={o.quality}
          min={0}
          max={100}
          onValueChange={(quality) => onChange({ quality })}
        />
      )}
      <SliderOption
        label='압축 노력'
        description='높을수록 느리지만 더 작아져요.'
        value={o.effort}
        min={1}
        max={9}
        onValueChange={(effort) => onChange({ effort })}
      />
      <AdvancedOptions>
        <SwitchOption
          label='프로그레시브 렌더링'
          checked={o.progressive}
          onCheckedChange={(progressive) => onChange({ progressive })}
        />
        {o.lossless ? (
          <SwitchOption
            label='약간의 손실 허용 (손실 팔레트)'
            checked={o.lossyPalette}
            onCheckedChange={(lossyPalette) => onChange({ lossyPalette })}
          />
        ) : (
          <>
            <SwitchOption
              label='대체 손실 모드 (Modular)'
              checked={o.lossyModular}
              onCheckedChange={(lossyModular) => onChange({ lossyModular })}
            />
            <SelectOption
              label='경계 보존 필터'
              value={o.epf}
              items={JXL_EPF}
              onValueChange={(epf) => onChange({ epf })}
            />
            <SliderOption
              label='노이즈 합성 (ISO)'
              value={o.photonNoiseIso}
              min={0}
              max={50000}
              step={100}
              onValueChange={(photonNoiseIso) => onChange({ photonNoiseIso })}
            />
          </>
        )}
        <SliderOption
          label='디코딩 속도 최적화'
          value={o.decodingSpeedTier}
          min={0}
          max={4}
          onValueChange={(decodingSpeedTier) => onChange({ decodingSpeedTier })}
        />
      </AdvancedOptions>
    </>
  )
}

/* ───────────────────────── OxiPNG ───────────────────────── */

function OxipngForm({ options: o, onChange }: FormProps<OxipngOptions>) {
  return (
    <>
      <SliderOption
        label='압축 노력'
        description='높을수록 느리지만 더 작아져요.'
        value={o.level}
        min={0}
        max={6}
        onValueChange={(level) => onChange({ level })}
      />
      <SwitchOption label='인터레이스' checked={o.interlace} onCheckedChange={(interlace) => onChange({ interlace })} />
      <SwitchOption
        label='투명 픽셀 최적화'
        description='완전히 투명한 픽셀의 색상 정보를 버려 용량을 줄여요.'
        checked={o.optimiseAlpha}
        onCheckedChange={(optimiseAlpha) => onChange({ optimiseAlpha })}
      />
    </>
  )
}
