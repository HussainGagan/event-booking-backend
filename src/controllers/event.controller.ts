import { Request, Response, NextFunction } from "express";
import { eventService } from "../services/event.service";

export class EventController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const event = await eventService.create(req.body, req.user!.id);
      res.status(201).json({
        success: true,
        message: "Event created successfully",
        data: event,
      });
    } catch (error) {
      next(error);
    }
  }

  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const events = await eventService.findAll();
      res.status(200).json({
        success: true,
        data: events,
      });
    } catch (error) {
      next(error);
    }
  }

  async findById(req: Request, res: Response, next: NextFunction) {
    try {
      const event = await eventService.findById(Number(req.params.id));
      res.status(200).json({
        success: true,
        data: event,
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const event = await eventService.update(
        Number(req.params.id),
        req.body,
        req.user!.id
      );
      res.status(200).json({
        success: true,
        message: "Event updated successfully",
        data: event,
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await eventService.delete(
        Number(req.params.id),
        req.user!.id
      );
      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const eventController = new EventController();
