import { Request, Response } from "express";
import { prisma } from "@/database/prisma";
import { z } from "zod";
import { DeliveryStatus } from "@prisma/client";

class DeliveriesStatusController {
  async update(req: Request, res: Response) {
    const paramsSchema = z.object({
      id: z.string().uuid(),
    });
    
    const updateDeliveryStatusBodySchema = z.object({
      status: z.nativeEnum(DeliveryStatus),
    });
    
    const { id } = paramsSchema.parse(req.params);
    const { status } = updateDeliveryStatusBodySchema.parse(req.body);

    await prisma.delivery.update({
      data: { status },
      where: { id },
    });

    await prisma.deliveringLog.create({
      data: {
        deliveryId: id,
        description: `Delivery status updated to ${status}`,
      },
    });

    return res.status(200).json({ message: "Delivery status updated successfully :)" });
  }
}

export { DeliveriesStatusController };
