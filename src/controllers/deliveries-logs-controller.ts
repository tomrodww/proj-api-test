import { Request, Response } from "express";
import { prisma } from "@/database/prisma";
import { z } from "zod";
import { DeliveryStatus } from "@prisma/client";
import { AppError } from "@/utils/AppError";

class DeliveriesLogsController {
  async create(req: Request, res: Response) {
    const createDeliveryLogBodySchema = z.object({
      delivery_id: z.string().uuid(),
      description: z.string(),
    });

    const { delivery_id, description } = createDeliveryLogBodySchema.parse(req.body);

    const delivery = await prisma.delivery.findUnique({
      where: { id: delivery_id },
    });

    if (!delivery) {
      throw new AppError("Delivery not found", 404);
    }

    if (delivery.status === "delivered") {
      throw new AppError("Delivery already delivered", 400);
    }

    if (delivery.status === "processing") {
      throw new AppError("Delivery is processing, change to shipped", 400);
    }

    await prisma.deliveringLog.create({
      data: { deliveryId: delivery_id, description },
    });

    return res.status(201).json({ message: "Delivery log created successfully :)" });
  }

  async show(req: Request, res: Response) {
    const paramsSchema = z.object({
      delivery_id: z.string().uuid(),
    });

    const { delivery_id } = paramsSchema.parse(req.params);

    const delivery = await prisma.delivery.findUnique({
      where: { id: delivery_id },
      include: {
        //user: true,
        //deliveringLogs: true,
      },
    });

    if (!delivery) {
      throw new AppError("Delivery not found", 404);
    }

    const deliveryLogs = await prisma.deliveringLog.findMany({
      where: { deliveryId: delivery_id },
    });

    if (req.user?.role === "customer" || delivery?.userId !== req.user.id) {
      throw new AppError("You are not allowed to see this page", 403);
    }

    return res.status(200).json({ delivery, deliveryLogs });
  }
}

export { DeliveriesLogsController };
