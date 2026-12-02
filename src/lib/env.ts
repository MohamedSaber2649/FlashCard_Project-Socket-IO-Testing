import z from "zod";
process.loadEnvFile();
const schema = z.object({
    PORT: z.coerce.number().default(3000),
    DATABASE_URL: z.string(),
    JWT_SECRET: z.string(),
    NODE_ENV: z.string()
})
export const Env = schema.parse(process.env);