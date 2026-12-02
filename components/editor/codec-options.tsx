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
import { useI18n } from '@/components/i18n-provider'
import { interpolate, type Dictionary } from '@/lib/i18n/dictionaries'
import { AdvancedOptions, NumberOption, Reveal, SelectOption, SliderOption, SwitchOption } from './option-fields'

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
  const { t } = useI18n()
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
      return <Note>{t.codec.notes.png}</Note>
    case 'qoi':
      return <Note>{t.codec.notes.qoi}</Note>
    case 'original':
      return <Note>{t.codec.notes.original}</Note>
  }
}

function Note({ children }: { children: React.ReactNode }) {
  return <p className='text-sm font-normal text-muted-foreground'>{children}</p>
}

const jpegColorSpaces = (t: Dictionary) => [
  { label: 'YCbCr', value: 3 },
  { label: 'RGB', value: 2 },
  { label: t.codec.jpeg.grayscale, value: 1 },
]

const jpegQuantTables = (t: Dictionary) => [
  { label: 'JPEG Annex K', value: 0 },
  { label: 'Flat', value: 1 },
  { label: t.codec.jpeg.quantMssim, value: 2 },
  { label: 'ImageMagick', value: 3 },
  { label: t.codec.jpeg.quantPsnrHvsM, value: 4 },
  { label: 'Klein et al.', value: 5 },
  { label: 'Watson et al.', value: 6 },
  { label: 'Ahumada et al.', value: 7 },
  { label: 'Peterson et al.', value: 8 },
]

function JpegForm({ options: o, onChange }: FormProps<JpegOptions>) {
  const { t } = useI18n()
  const isYCbCr = o.color_space === 3
  return (
    <>
      <SliderOption
        label={t.codec.quality}
        value={o.quality}
        min={0}
        max={100}
        onValueChange={(quality) => onChange({ quality })}
      />
      <AdvancedOptions>
        <SelectOption
          label={t.codec.jpeg.colorSpace}
          value={o.color_space}
          items={jpegColorSpaces(t)}
          onValueChange={(color_space) => onChange({ color_space })}
        />
        <Reveal show={isYCbCr}>
          <SwitchOption
            label={t.codec.jpeg.autoSubsample}
            checked={o.auto_subsample}
            onCheckedChange={(auto_subsample) => onChange({ auto_subsample })}
          />
          <Reveal show={!o.auto_subsample}>
            <SliderOption
              label={t.codec.chromaSubsample}
              value={o.chroma_subsample}
              min={1}
              max={4}
              onValueChange={(chroma_subsample) => onChange({ chroma_subsample })}
            />
          </Reveal>
          <SwitchOption
            label={t.codec.jpeg.separateChromaQuality}
            checked={o.separate_chroma_quality}
            onCheckedChange={(separate_chroma_quality) => onChange({ separate_chroma_quality })}
          />
          <Reveal show={o.separate_chroma_quality}>
            <SliderOption
              label={t.codec.jpeg.chromaQuality}
              value={o.chroma_quality}
              min={0}
              max={100}
              onValueChange={(chroma_quality) => onChange({ chroma_quality })}
            />
          </Reveal>
        </Reveal>
        <SwitchOption
          label={t.codec.jpeg.baseline}
          checked={o.baseline}
          onCheckedChange={(baseline) => onChange({ baseline })}
        />
        {o.baseline ? (
          <SwitchOption
            label={t.codec.jpeg.optimizeCoding}
            checked={o.optimize_coding}
            onCheckedChange={(optimize_coding) => onChange({ optimize_coding })}
          />
        ) : (
          <SwitchOption
            label={t.codec.progressive}
            checked={o.progressive}
            onCheckedChange={(progressive) => onChange({ progressive })}
          />
        )}
        <SwitchOption
          label={t.codec.jpeg.arithmetic}
          description={t.codec.jpeg.arithmeticHint}
          checked={o.arithmetic}
          onCheckedChange={(arithmetic) => onChange({ arithmetic })}
        />
        <SliderOption
          label={t.codec.jpeg.smoothing}
          value={o.smoothing}
          min={0}
          max={100}
          onValueChange={(smoothing) => onChange({ smoothing })}
        />
        <SelectOption
          label={t.codec.jpeg.quantTable}
          value={o.quant_table}
          items={jpegQuantTables(t)}
          onValueChange={(quant_table) => onChange({ quant_table })}
        />
        <SwitchOption
          label={t.codec.jpeg.trellisMultipass}
          checked={o.trellis_multipass}
          onCheckedChange={(trellis_multipass) => onChange({ trellis_multipass })}
        />
        <SwitchOption
          label={t.codec.jpeg.trellisOptZero}
          checked={o.trellis_opt_zero}
          onCheckedChange={(trellis_opt_zero) => onChange({ trellis_opt_zero })}
        />
        <SwitchOption
          label={t.codec.jpeg.trellisOptTable}
          checked={o.trellis_opt_table}
          onCheckedChange={(trellis_opt_table) => onChange({ trellis_opt_table })}
        />
        <SliderOption
          label={t.codec.jpeg.trellisLoops}
          value={o.trellis_loops}
          min={1}
          max={50}
          onValueChange={(trellis_loops) => onChange({ trellis_loops })}
        />
      </AdvancedOptions>
    </>
  )
}

const webpPreprocessing = (t: Dictionary) => [
  { label: t.codec.none, value: 0 },
  { label: t.codec.webp.segmentSmooth, value: 1 },
  { label: t.codec.webp.pseudoRandomDither, value: 2 },
]

const webpAlphaFiltering = (t: Dictionary) => [
  { label: t.codec.none, value: 0 },
  { label: t.codec.webp.alphaFilterFast, value: 1 },
  { label: t.codec.webp.alphaFilterBest, value: 2 },
]

const flag = (value: boolean) => (value ? 1 : 0)

function WebpForm({ options: o, onChange }: FormProps<WebpOptions>) {
  const { t } = useI18n()
  const lossless = o.lossless === 1
  return (
    <>
      <SwitchOption
        label={t.codec.lossless}
        checked={lossless}
        onCheckedChange={(v) => onChange({ lossless: flag(v) })}
      />

      {lossless ? (
        <>
          <SliderOption
            label={t.codec.effort}
            description={t.codec.effortHint}
            value={o.method}
            min={0}
            max={6}
            onValueChange={(method) => onChange({ method })}
          />
          <SliderOption
            label={t.codec.webp.losslessQuality}
            value={o.quality}
            min={0}
            max={100}
            onValueChange={(quality) => onChange({ quality })}
          />
          <AdvancedOptions>
            <SliderOption
              label={t.codec.webp.nearLossless}
              description={t.codec.webp.nearLosslessHint}
              value={100 - o.near_lossless}
              min={0}
              max={100}
              onValueChange={(v) => onChange({ near_lossless: 100 - v })}
            />
            <SwitchOption
              label={t.codec.webp.discreteTone}
              description={t.codec.webp.discreteToneHint}
              checked={o.image_hint === 3}
              onCheckedChange={(v) => onChange({ image_hint: v ? 3 : 0 })}
            />
            <SwitchOption
              label={t.codec.webp.deltaPalette}
              checked={o.use_delta_palette === 1}
              onCheckedChange={(v) => onChange({ use_delta_palette: flag(v) })}
            />
            <SwitchOption
              label={t.codec.exact}
              checked={o.exact === 1}
              onCheckedChange={(v) => onChange({ exact: flag(v) })}
            />
            <SwitchOption
              label={t.codec.lowMemory}
              checked={o.low_memory === 1}
              onCheckedChange={(v) => onChange({ low_memory: flag(v) })}
            />
          </AdvancedOptions>
        </>
      ) : (
        <>
          <SliderOption
            label={t.codec.quality}
            value={o.quality}
            min={0}
            max={100}
            onValueChange={(quality) => onChange({ quality })}
          />
          <AdvancedOptions>
            <SliderOption
              label={t.codec.effort}
              description={t.codec.effortHint}
              value={o.method}
              min={0}
              max={6}
              onValueChange={(method) => onChange({ method })}
            />
            <SwitchOption
              label={t.codec.webp.alphaCompression}
              checked={o.alpha_compression === 1}
              onCheckedChange={(v) => onChange({ alpha_compression: flag(v) })}
            />
            <SliderOption
              label={t.codec.alphaQuality}
              value={o.alpha_quality}
              min={0}
              max={100}
              onValueChange={(alpha_quality) => onChange({ alpha_quality })}
            />
            <SelectOption
              label={t.codec.webp.alphaFiltering}
              value={o.alpha_filtering}
              items={webpAlphaFiltering(t)}
              onValueChange={(alpha_filtering) => onChange({ alpha_filtering })}
            />
            <SwitchOption
              label={t.codec.webp.autoFilter}
              checked={o.autofilter === 1}
              onCheckedChange={(v) => onChange({ autofilter: flag(v) })}
            />
            <Reveal show={o.autofilter !== 1}>
              <SliderOption
                label={t.codec.webp.filterStrength}
                value={o.filter_strength}
                min={0}
                max={100}
                onValueChange={(filter_strength) => onChange({ filter_strength })}
              />
            </Reveal>
            <SwitchOption
              label={t.codec.webp.strongFilter}
              checked={o.filter_type === 1}
              onCheckedChange={(v) => onChange({ filter_type: flag(v) })}
            />
            <SliderOption
              label={t.codec.webp.filterSharpness}
              value={o.filter_sharpness}
              min={0}
              max={7}
              onValueChange={(filter_sharpness) => onChange({ filter_sharpness })}
            />
            <SliderOption
              label={t.codec.webp.sns}
              value={o.sns_strength}
              min={0}
              max={100}
              onValueChange={(sns_strength) => onChange({ sns_strength })}
            />
            <SelectOption
              label={t.codec.webp.preprocessing}
              value={o.preprocessing}
              items={webpPreprocessing(t)}
              onValueChange={(preprocessing) => onChange({ preprocessing })}
            />
            <SliderOption
              label={t.codec.webp.segments}
              value={o.segments}
              min={1}
              max={4}
              onValueChange={(segments) => onChange({ segments })}
            />
            <SliderOption
              label={t.codec.webp.partitions}
              value={o.partitions}
              min={0}
              max={3}
              onValueChange={(partitions) => onChange({ partitions })}
            />
            <SliderOption
              label={t.codec.webp.partitionLimit}
              value={o.partition_limit}
              min={0}
              max={100}
              onValueChange={(partition_limit) => onChange({ partition_limit })}
            />
            <SliderOption
              label={t.codec.webp.pass}
              value={o.pass}
              min={1}
              max={10}
              onValueChange={(pass) => onChange({ pass })}
            />
            <NumberOption
              label={t.codec.webp.targetSize}
              description={t.codec.webp.targetSizeHint}
              value={o.target_size}
              min={0}
              onValueChange={(target_size) => onChange({ target_size })}
            />
            <NumberOption
              label={t.codec.webp.targetPsnr}
              description={t.codec.webp.targetPsnrHint}
              value={o.target_PSNR}
              min={0}
              max={99}
              step={0.1}
              onValueChange={(target_PSNR) => onChange({ target_PSNR })}
            />
            <SwitchOption
              label={t.codec.sharpYuv}
              description={t.codec.sharpYuvHint}
              checked={o.use_sharp_yuv === 1}
              onCheckedChange={(v) => onChange({ use_sharp_yuv: flag(v) })}
            />
            <SwitchOption
              label={t.codec.webp.emulateJpegSize}
              checked={o.emulate_jpeg_size === 1}
              onCheckedChange={(v) => onChange({ emulate_jpeg_size: flag(v) })}
            />
            <SwitchOption
              label={t.codec.exact}
              checked={o.exact === 1}
              onCheckedChange={(v) => onChange({ exact: flag(v) })}
            />
            <SwitchOption
              label={t.codec.lowMemory}
              checked={o.low_memory === 1}
              onCheckedChange={(v) => onChange({ low_memory: flag(v) })}
            />
          </AdvancedOptions>
        </>
      )}
    </>
  )
}

const avifSubsample = (t: Dictionary) => [
  { label: t.codec.avif.subsample400, value: 0 },
  { label: t.codec.avif.subsample420, value: 1 },
  { label: t.codec.avif.subsample422, value: 2 },
  { label: t.codec.avif.subsample444, value: 3 },
]

const AVIF_BIT_DEPTH = [
  { label: '8bit', value: 8 },
  { label: '10bit', value: 10 },
  { label: '12bit', value: 12 },
] as const

const avifTune = (t: Dictionary) => [
  { label: t.codec.auto, value: 0 },
  { label: 'PSNR', value: 1 },
  { label: 'SSIM', value: 2 },
]

function AvifForm({ options: o, onChange }: FormProps<AvifOptions>) {
  const { t } = useI18n()
  const separateAlpha = o.qualityAlpha !== -1
  return (
    <>
      <SwitchOption
        label={t.codec.lossless}
        checked={o.lossless}
        onCheckedChange={(lossless) => onChange({ lossless })}
      />
      <Reveal show={!o.lossless}>
        <SliderOption
          label={t.codec.quality}
          value={o.quality}
          min={0}
          max={100}
          onValueChange={(quality) => onChange({ quality })}
        />
      </Reveal>
      <SliderOption
        label={t.codec.effort}
        description={t.codec.effortHint}
        value={10 - o.speed}
        min={0}
        max={10}
        onValueChange={(effort) => onChange({ speed: 10 - effort })}
      />
      <AdvancedOptions>
        <Reveal show={!o.lossless}>
          <SwitchOption
            label={t.codec.avif.separateAlpha}
            checked={separateAlpha}
            onCheckedChange={(v) => onChange({ qualityAlpha: v ? o.quality : -1 })}
          />
          <Reveal show={separateAlpha}>
            <SliderOption
              label={t.codec.alphaQuality}
              value={o.qualityAlpha}
              min={0}
              max={100}
              onValueChange={(qualityAlpha) => onChange({ qualityAlpha })}
            />
          </Reveal>
          <SelectOption
            label={t.codec.chromaSubsample}
            value={o.subsample}
            items={avifSubsample(t)}
            onValueChange={(subsample) => onChange({ subsample })}
          />
        </Reveal>
        <SelectOption
          label={t.codec.avif.bitDepth}
          value={o.bitDepth}
          items={AVIF_BIT_DEPTH}
          onValueChange={(bitDepth) => onChange({ bitDepth })}
        />
        <SelectOption
          label={t.codec.avif.tune}
          value={o.tune}
          items={avifTune(t)}
          onValueChange={(tune) => onChange({ tune })}
        />
        <SwitchOption
          label={t.codec.sharpYuv}
          description={t.codec.sharpYuvHint}
          checked={o.enableSharpYUV}
          onCheckedChange={(enableSharpYUV) => onChange({ enableSharpYUV })}
        />
        <SwitchOption
          label={t.codec.avif.chromaDeltaQ}
          checked={o.chromaDeltaQ}
          onCheckedChange={(chromaDeltaQ) => onChange({ chromaDeltaQ })}
        />
        <SliderOption
          label={t.codec.avif.denoise}
          value={o.denoiseLevel}
          min={0}
          max={50}
          onValueChange={(denoiseLevel) => onChange({ denoiseLevel })}
        />
        <SliderOption
          label={t.codec.avif.sharpness}
          value={o.sharpness}
          min={0}
          max={7}
          onValueChange={(sharpness) => onChange({ sharpness })}
        />
        <SliderOption
          label={t.codec.avif.tileRows}
          value={o.tileRowsLog2}
          min={0}
          max={6}
          onValueChange={(tileRowsLog2) => onChange({ tileRowsLog2 })}
        />
        <SliderOption
          label={t.codec.avif.tileCols}
          value={o.tileColsLog2}
          min={0}
          max={6}
          onValueChange={(tileColsLog2) => onChange({ tileColsLog2 })}
        />
      </AdvancedOptions>
    </>
  )
}

const jxlEpf = (t: Dictionary) => [
  { label: t.codec.auto, value: -1 },
  { label: t.codec.jxl.epfOff, value: 0 },
  { label: interpolate(t.codec.jxl.epfLevel, { n: 1 }), value: 1 },
  { label: interpolate(t.codec.jxl.epfLevel, { n: 2 }), value: 2 },
  { label: interpolate(t.codec.jxl.epfLevel, { n: 3 }), value: 3 },
]

function JxlForm({ options: o, onChange }: FormProps<JxlOptions>) {
  const { t } = useI18n()
  return (
    <>
      <SwitchOption
        label={t.codec.lossless}
        checked={o.lossless}
        onCheckedChange={(lossless) => onChange({ lossless })}
      />
      <Reveal show={!o.lossless}>
        <SliderOption
          label={t.codec.quality}
          value={o.quality}
          min={0}
          max={100}
          onValueChange={(quality) => onChange({ quality })}
        />
      </Reveal>
      <SliderOption
        label={t.codec.effort}
        description={t.codec.effortHint}
        value={o.effort}
        min={1}
        max={9}
        onValueChange={(effort) => onChange({ effort })}
      />
      <AdvancedOptions>
        <SwitchOption
          label={t.codec.progressive}
          checked={o.progressive}
          onCheckedChange={(progressive) => onChange({ progressive })}
        />
        {o.lossless ? (
          <SwitchOption
            label={t.codec.jxl.lossyPalette}
            checked={o.lossyPalette}
            onCheckedChange={(lossyPalette) => onChange({ lossyPalette })}
          />
        ) : (
          <>
            <SwitchOption
              label={t.codec.jxl.lossyModular}
              checked={o.lossyModular}
              onCheckedChange={(lossyModular) => onChange({ lossyModular })}
            />
            <SelectOption
              label={t.codec.jxl.epf}
              value={o.epf}
              items={jxlEpf(t)}
              onValueChange={(epf) => onChange({ epf })}
            />
            <SliderOption
              label={t.codec.jxl.photonNoise}
              value={o.photonNoiseIso}
              min={0}
              max={50000}
              step={100}
              onValueChange={(photonNoiseIso) => onChange({ photonNoiseIso })}
            />
          </>
        )}
        <SliderOption
          label={t.codec.jxl.decodingSpeed}
          value={o.decodingSpeedTier}
          min={0}
          max={4}
          onValueChange={(decodingSpeedTier) => onChange({ decodingSpeedTier })}
        />
      </AdvancedOptions>
    </>
  )
}

function OxipngForm({ options: o, onChange }: FormProps<OxipngOptions>) {
  const { t } = useI18n()
  return (
    <>
      <SliderOption
        label={t.codec.effort}
        description={t.codec.effortHint}
        value={o.level}
        min={0}
        max={6}
        onValueChange={(level) => onChange({ level })}
      />
      <SwitchOption
        label={t.codec.oxipng.interlace}
        checked={o.interlace}
        onCheckedChange={(interlace) => onChange({ interlace })}
      />
      <SwitchOption
        label={t.codec.oxipng.optimiseAlpha}
        description={t.codec.oxipng.optimiseAlphaHint}
        checked={o.optimiseAlpha}
        onCheckedChange={(optimiseAlpha) => onChange({ optimiseAlpha })}
      />
    </>
  )
}
