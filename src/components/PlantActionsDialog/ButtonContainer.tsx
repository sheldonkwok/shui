import { cva } from "class-variance-authority";
import { useEffect, useState } from "react";
import { useRouter } from "waku";
import { apiClient } from "../../api/client.ts";
import { frames, notebook, press } from "../../styles/notebook.ts";
import { DROP_WHITE, SPROUT, TIMER } from "../icon-sprites.ts";
import { PixelIcon } from "../PixelIcon.tsx";
import { Toggle } from "../ui/Toggle.tsx";
import { WheelSelect } from "../ui/WheelSelect.tsx";

const waterButton = cva([
  frames.blue,
  press,
  "group h-[78px] p-0 box-border flex items-center justify-center bg-transparent",
]);
const waterIcon = cva("motion-reduce:animate-none!", {
  variants: {
    watering: {
      true: "animate-[drip_0.6s_steps(2)_infinite]",
      false: "group-enabled:group-hover:animate-[drip_0.6s_steps(2)_infinite]",
    },
  },
});
const buttonContainer = cva([
  "relative w-[82px] box-content shrink-0 pl-3 pr-[11px] flex flex-col gap-2",
  "before:content-[''] before:absolute before:left-0 before:inset-y-0 before:w-0.5 before:bg-[repeating-linear-gradient(#d3c4a5_0_6px,transparent_6px_10px)]",
]);
const delayRow = cva("flex gap-1.5");
const delayButton = cva([
  frames.cream,
  press,
  "w-9 h-14 p-0 box-border shrink-0 flex items-center justify-center bg-transparent",
]);
const DEFAULT_DELAY_DAYS = 3;
const errorText = cva([notebook.error, "text-center"]);

interface ButtonContainerProps {
  plantId: number;
  loggedIn: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ButtonContainer({ plantId, loggedIn, open, onOpenChange }: ButtonContainerProps) {
  const router = useRouter();
  const [fertilizeToggled, setFertilizeToggled] = useState(false);
  const [delayDays, setDelayDays] = useState(DEFAULT_DELAY_DAYS);
  const [isWatering, setIsWatering] = useState(false);
  const [delayFailed, setDelayFailed] = useState(false);
  const [waterFailed, setWaterFailed] = useState(false);

  useEffect(() => {
    if (!open) {
      setFertilizeToggled(false);
      setDelayDays(DEFAULT_DELAY_DAYS);
      setIsWatering(false);
      setDelayFailed(false);
      setWaterFailed(false);
    }
  }, [open]);

  const handleDelay = async () => {
    if (delayDays < 1) return;
    setDelayFailed(false);
    try {
      const res = await apiClient.api.plants[":id"].delay.$post({
        param: { id: String(plantId) },
        json: { numDays: delayDays },
      });
      if (!res.ok) {
        setDelayFailed(true);
        return;
      }
    } catch {
      setDelayFailed(true);
      return;
    }
    onOpenChange(false);
    router.reload();
  };

  const handleWater = async () => {
    setIsWatering(true);
    setWaterFailed(false);
    try {
      const res = await apiClient.api.plants[":id"].water.$post({
        param: { id: String(plantId) },
        json: { fertilized: fertilizeToggled },
      });
      if (!res.ok) {
        setWaterFailed(true);
        return;
      }
      setFertilizeToggled(false);
    } catch {
      setWaterFailed(true);
      return;
    } finally {
      setIsWatering(false);
    }
    onOpenChange(false);
    router.reload();
  };

  return (
    <div className={buttonContainer()}>
      <button
        className={waterButton()}
        type="button"
        onClick={handleWater}
        disabled={!loggedIn || isWatering}
        aria-label="Water plant"
      >
        <PixelIcon sprite={DROP_WHITE} scale={2} className={waterIcon({ watering: isWatering })} />
      </button>
      <Toggle
        pressed={fertilizeToggled}
        onPressedChange={setFertilizeToggled}
        disabled={!loggedIn}
        aria-label="Toggle fertilize"
      >
        <PixelIcon sprite={SPROUT} />
      </Toggle>
      <div className={delayRow()}>
        <WheelSelect
          value={delayDays}
          onChange={setDelayDays}
          min={1}
          max={7}
          disabled={!loggedIn}
          label="Delay days"
        />
        <button
          className={delayButton()}
          type="button"
          onClick={handleDelay}
          disabled={!loggedIn}
          aria-label="Delay watering"
        >
          <PixelIcon sprite={TIMER} />
        </button>
      </div>
      {waterFailed && (
        <p className={errorText()} role="alert">
          Couldn't water
        </p>
      )}
      {delayFailed && (
        <p className={errorText()} role="alert">
          Couldn't delay
        </p>
      )}
    </div>
  );
}
