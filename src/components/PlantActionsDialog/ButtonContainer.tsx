import { cva } from "class-variance-authority";
import { useState } from "react";
import { apiClient } from "../../api/client.ts";
import { useMutation } from "../../hooks/useMutation.ts";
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
  onClose: () => void;
}

export function ButtonContainer({ plantId, loggedIn, onClose }: ButtonContainerProps) {
  const [fertilizeToggled, setFertilizeToggled] = useState(false);
  const [delayDays, setDelayDays] = useState(DEFAULT_DELAY_DAYS);
  const water = useMutation();
  const delay = useMutation();
  const disabled = !loggedIn || water.pending || delay.pending;
  const param = { id: String(plantId) };

  const handleDelay = async () => {
    const ok = await delay.send(
      () => apiClient.api.plants[":id"].delay.$post({ param, json: { numDays: delayDays } }),
      "Couldn't delay",
    );
    if (ok) onClose();
  };

  const handleWater = async () => {
    const ok = await water.send(
      () => apiClient.api.plants[":id"].water.$post({ param, json: { fertilized: fertilizeToggled } }),
      "Couldn't water",
    );
    if (ok) onClose();
  };

  return (
    <div className={buttonContainer()}>
      <button
        className={waterButton()}
        type="button"
        onClick={handleWater}
        disabled={disabled}
        aria-label="Water plant"
      >
        <PixelIcon sprite={DROP_WHITE} scale={2} className={waterIcon({ watering: water.pending })} />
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
          disabled={disabled}
          aria-label="Delay watering"
        >
          <PixelIcon sprite={TIMER} />
        </button>
      </div>
      {water.error && (
        <p className={errorText()} role="alert">
          {water.error}
        </p>
      )}
      {delay.error && (
        <p className={errorText()} role="alert">
          {delay.error}
        </p>
      )}
    </div>
  );
}
