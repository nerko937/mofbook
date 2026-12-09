import { Button } from "react-native";
import { useDbExport } from "@/hooks/db-export";

export default function Export() {
  const { isExporting, exportBackup } = useDbExport();
  return <Button title="export data" onPress={exportBackup} />;
}
