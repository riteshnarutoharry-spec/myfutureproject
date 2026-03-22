import { z } from "zod";
import { FC, useState } from "react";
import { Assets } from "@app/components/assets";
import { Button } from "@app/components/ui/button";
import { LatLng, AddressDetails } from "./LocationDraggableMap";
import { Loader2 } from "lucide-react";
import LocationDraggableGoogleMap from "./GoogleMapLocation";
import { Wrapper, Status } from "@googlemaps/react-wrapper";
import { createPortal } from "react-dom";


const modalSchema = z.object({
  isOpen: z.boolean(),
  onClose: z.function().args().returns(z.void()).optional(),
  onConfirm: z
    .function()
    .args(
      z.object({
        location: z.object({ lat: z.number(), lng: z.number() }),
        address: z.string(),
        rawAddress: z.record(z.any()),
      })
    )
    .returns(z.void())
    .optional(),
});

type ModalProps = z.infer<typeof modalSchema>;

export const LocationModal: FC<ModalProps> = ({ isOpen, onClose, onConfirm }) => {
  // Default value of Pune location
  const [location, setLocation] = useState<LatLng>({
    lat: 0,
    lng: 0,
  });
  const [address, setAddress] = useState<string>("");
  const [rawAddress, setRawAddress] = useState<AddressDetails>({});

  if (!isOpen) return null;


  const handleChange = (pos: LatLng, addr: string, raw: any) => {
    setLocation(pos);
    setAddress(addr);
    setRawAddress(raw);
  };

  const handleSubmit = () => {
    if (onConfirm) {
      onConfirm({ location, address, rawAddress });
    }

    if (onClose) onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-55 flex items-center justify-center bg-foreground/60 px-4">
      <div className="relative bg-secondary-foreground rounded-2xl shadow-xl w-full max-w-3xl p-7 animate-fade-in-up flex flex-col items-center">
        <Assets.CloseBtn
          onClick={onClose}
          className="absolute top-6 right-6 cursor-pointer hover:scale-105 transform transition-transform"
        />
        <h2 className="text-xl font-semibold text-center mb-3">Location</h2>

        <Wrapper apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!} render={(status: Status) => <div>Loading..</div>}>
          <div className="w-full rounded-4xl max-w-2xl h-[300px] shadow-sm overflow-hidden mb-4 bg-muted">
            <LocationDraggableGoogleMap value={location} onChange={handleChange} height={300} />
          </div>
        </Wrapper>
        <div className="text-center space-y-1 mb-4">
        <h3 className="text-md font-normal text-disabledDark">Pinned Location</h3>

        {address ? ( 
          <div className="text-base text-foreground">{address}</div>
        ) : (
          <div className="flex items-center justify-center space-x-2 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
          </div>
        )}

      </div>

        <div className="text-center">
          <Button variant="submit" className="rounded-lg" onClick={handleSubmit}>
            Confirm Location
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
};
