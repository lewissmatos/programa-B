import fs from "fs";
import path from "path";
import { Credito, guardarCreditos } from "./guardarCreditos.ts";
const FILE_PATH = path.join(process.cwd(), "data", "creditos_unapec.json");

const creditosData = JSON.parse(fs.readFileSync(FILE_PATH, "utf-8")) as {
	meta: { total_registros: number; total_aprobado: number };
	creditos: Credito[];
};

if (creditosData.creditos.length !== creditosData.meta.total_registros) {
	console.error(
		"Error: El número de créditos no coincide con el total de registros en los metadatos."
	);
} else {
	try {
		await guardarCreditos(
			creditosData.creditos,
			creditosData.meta.total_aprobado
		);
		console.log("Créditos guardados exitosamente en la base de datos.");
	} catch (error) {
		console.error("Error al guardar créditos:", error);
	}
}
