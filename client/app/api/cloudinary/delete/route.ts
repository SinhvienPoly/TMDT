import cloudinary from "@/lib/cloudinary"; 
import type {DeleteApiResponse} from '@/lib/cloudinary';

import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { publicId } = await request.json();
  
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return NextResponse.json(result);
  } catch (error) {
    const err = error as DeleteApiResponse

    return NextResponse.json({ error: err.message }, { status: err.http_code });
  }
}