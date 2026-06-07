import { Request, Response } from 'express';
import fetch from 'node-fetch';
import FormData from 'form-data';

const HF_TOKEN = process.env.HF_TOKEN;

export const tryOnProduct = async (req: Request, res: Response) => {
  try {
    const { human_img, garm_img, garment_des } = req.body;

    if (!human_img || !garm_img) {
      return res.status(400).json({ error: 'Images required' });
    }

    // Convert base64 to buffer
    const humanBuffer = Buffer.from(human_img.replace(/^data:image\/\w+;base64,/, ''), 'base64');
    const garmentBuffer = Buffer.from(garm_img.replace(/^data:image\/\w+;base64,/, ''), 'base64');

    const formData = new FormData();
    formData.append('human_img', humanBuffer, { filename: 'human.jpg', contentType: 'image/jpeg' });
    formData.append('garm_img', garmentBuffer, { filename: 'garment.jpg', contentType: 'image/jpeg' });
    formData.append('garment_des', garment_des || 'clothing');
    formData.append('is_checked', 'true');
    formData.append('is_checked_crop', 'false');
    formData.append('denoise_steps', '30');
    formData.append('seed', '42');

    const response = await fetch('https://yisol-idm-vton.hf.space/run/predict', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${HF_TOKEN}`,
        ...formData.getHeaders(),
      },
      body: formData,
    });

    if (!response.ok) {
      const err = await response.text();
      return res.status(500).json({ error: 'HF Space error', detail: err });
    }

    const data = await response.json() as any;
    return res.json({ result: data?.data?.[0]?.url || data?.data?.[0] });

  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};