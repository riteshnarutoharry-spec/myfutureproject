import { ConfigModule } from "@app/lib/ENUM";
import { ConfigFormData } from "@app/lib/services/api/configSettings/apiTypes";

export interface ConfigFormProps {
  title: string;
  moduleName: ConfigModule;
  onClose: (refeatchData?: boolean) => void;
}
