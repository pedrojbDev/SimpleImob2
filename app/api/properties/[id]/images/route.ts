import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleRoute } from "@/lib/api/handler";
import { fail, ok } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/get-auth-user";
import { savePropertyImage } from "@/lib/services/image-upload";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  return handleRoute(async () => {
    const { id } = await context.params;
    const { auth, response } = await requireAuth(request);
    if (!auth) return response;

    const property = await prisma.property.findFirst({
      where: { id, ownerUserId: auth.user.id },
      include: { images: { orderBy: { displayOrder: "desc" }, take: 1 } }
    });
    if (!property) return fail(404, "PROPERTY_NOT_FOUND", "Imovel nao encontrado");

    const formData = await request.formData();
    const fileValue = formData.get("file");
    if (!(fileValue instanceof File)) return fail(400, "INVALID_FILE", "Arquivo de imagem obrigatorio");

    const { imageUrl } = await savePropertyImage({ file: fileValue, ownerUserId: auth.user.id, propertyId: property.id });

    const image = await prisma.propertyImage.create({
      data: {
        propertyId: property.id,
        imageUrl,
        displayOrder: (property.images[0]?.displayOrder ?? -1) + 1
      }
    });

    if (!property.featuredImageUrl) {
      await prisma.property.update({ where: { id: property.id }, data: { featuredImageUrl: image.imageUrl } });
    }

    return ok(image, { status: 201 });
  });
}
