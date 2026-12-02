import { z } from "zod";

const ID_ERROR = "Id must be a positive integer";

export const idParamSchema = z.object({
    id: z.coerce
        .number({ error: ID_ERROR })
        .int(ID_ERROR)
        .positive(ID_ERROR)
        .max(2147483647, ID_ERROR),
});