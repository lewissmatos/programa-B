export type Estudiante = {
	matricula_unapec: string;
	cedula: string;
};

export type Programa = {
	codigo: string;
	nombre: string;
};

export type InfoCredito = {
	monto_aprobado: number;
	saldo_actual: number;
	tasa_interes: number;
	fecha_inicio_pago: Date;
	cantidad_meses: number;
};

export type Credito = {
	id: number;
	estudiante: Estudiante;
	programa: Programa;
	info_credito: InfoCredito;
	estado: boolean;
};

//FUNCTION PRINCIPAL
const guardarCreditos = async (creditos: Credito[], totalAprobado: number) => {
	const { pool } = await import("./db.ts");
	const client = await pool.connect();
	try {
		await client.query("BEGIN");

		let totalCalculado = 0;
		const insertEstudianteQueryText = `INSERT INTO estudiantes (matricula_unapec, cedula)
			VALUES ($1, $2)
			ON CONFLICT (matricula_unapec) DO NOTHING;`;
		const insertProgramaQueryText = `INSERT INTO programas (codigo, nombre)
			VALUES ($1, $2)
			ON CONFLICT (codigo) DO NOTHING;`;
		const insertCreditoQueryText = `INSERT INTO creditos (matricula_estudiante, codigo_programa, monto_aprobado, saldo_actual, tasa_interes, fecha_inicio_pago, cantidad_meses, estado)
			VALUES ($1, $2, $3, $4, $5, $6, $7, $8);`;

		for (const credito of creditos) {
			const { estudiante, programa, info_credito } = credito;

			const estudianteValues = [estudiante.matricula_unapec, estudiante.cedula];
			const programaValues = [programa.codigo, programa.nombre];
			const creditoValues = [
				estudiante.matricula_unapec,
				programa.codigo,
				info_credito.monto_aprobado,
				info_credito.saldo_actual,
				info_credito.tasa_interes,
				info_credito.fecha_inicio_pago,
				info_credito.cantidad_meses,
				credito.estado,
			];

			await client.query(insertEstudianteQueryText, estudianteValues);
			await client.query(insertProgramaQueryText, programaValues);
			await client.query(insertCreditoQueryText, creditoValues);
			totalCalculado += credito.info_credito.monto_aprobado;
		}

		if (totalCalculado !== totalAprobado) {
			console.error(
				"Error: El monto total calculado no coincide con el monto total esperado."
			);
			await client.query("ROLLBACK");
		} else {
			await client.query("COMMIT");
		}
	} catch (error) {
		await client.query("ROLLBACK");
		console.error("Error al guardar créditos:", error);
	} finally {
		client.release();
	}
};
export { guardarCreditos };
