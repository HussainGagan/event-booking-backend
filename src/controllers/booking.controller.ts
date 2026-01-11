import { Request, Response, NextFunction } from "express";
import { bookingService } from "../services/booking.service";

export class BookingController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await bookingService.create(
        req.body,
        req.user!.id,
        req.user!.email
      );
      res.status(202).json({
        success: true,
        message: result.message,
        data: {
          jobId: result.jobId,
          eventName: result.eventName,
          quantity: result.quantity,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const bookings = await bookingService.findByCustomerId(req.user!.id);
      res.status(200).json({
        success: true,
        data: bookings,
      });
    } catch (error) {
      next(error);
    }
  }

  async findById(req: Request, res: Response, next: NextFunction) {
    try {
      const booking = await bookingService.findById(
        Number(req.params.id),
        req.user!.id
      );
      res.status(200).json({
        success: true,
        data: booking,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const bookingController = new BookingController();
