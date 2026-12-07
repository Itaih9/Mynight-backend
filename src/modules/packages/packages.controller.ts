import { Request, Response, NextFunction } from 'express';
import { packagesService } from './packages.service';
import { armPrice, launchSaleActive, LAUNCH_SALE_ENDS_LABEL } from '@/shared/config/priceTest';

class PackagesController {
  async getPublic(req: Request, res: Response, next: NextFunction) {
    try {
      const packages = await packagesService.getAll();
      // Album price test: show the visitor's arm price. The same arm is sent
      // with the payment, and the server charges it (payment.service).
      const arm = req.query.arm;
      const sale = launchSaleActive();
      const priced = packages.map((p: any) => {
        const testPrice = armPrice(arm, p.key);
        if (testPrice === undefined) return p;
        const out = { ...p, price: testPrice };
        if (sale && p.price > testPrice) {
          // Launch sale: the struck price is the normal price really charged.
          out.compareAtPrice = p.price;
          out.launchSale = true;
          out.launchSaleEnds = LAUNCH_SALE_ENDS_LABEL;
        } else if (typeof out.compareAtPrice === 'number' && out.compareAtPrice <= testPrice) {
          delete out.compareAtPrice;
        }
        return out;
      });
      res.json({ success: true, data: priced });
    } catch (error) {
      next(error);
    }
  }

  async getAllAdmin(_req: Request, res: Response, next: NextFunction) {
    try {
      const packages = await packagesService.getAllForAdmin();
      res.json({ success: true, data: packages });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { key } = req.params;
      const { title, englishTitle, price, order, isActive, compareAtPrice } = req.body;
      const updated = await packagesService.update(key, { title, englishTitle, price, order, isActive, compareAtPrice });
      res.json({ success: true, data: updated });
    } catch (error) {
      next(error);
    }
  }
}

export const packagesController = new PackagesController();
