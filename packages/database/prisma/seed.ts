import { PrismaClient, type Prisma } from '@prisma/client';

const prisma = new PrismaClient();

const regions = ['Pelotas', 'Rio Grande', 'Sao Lourenco', 'Camaqua', 'Zona Sul'];

const productSeed = [
  ['Pao Frances Congelado 25g', 'PAO-FRA-25', 'Paes', 'kg', 100, 5.4, 9.9, 80],
  ['Pao Frances Congelado 50g', 'PAO-FRA-50', 'Paes', 'kg', 80, 6.1, 11.5, 80],
  ['Pao de Queijo Coquetel', 'PDQ-COQ', 'Salgados', 'kg', 120, 12.2, 22.9, 50],
  ['Pao de Queijo Tradicional', 'PDQ-TRA', 'Salgados', 'kg', 80, 13.5, 24.9, 50],
  ['Croissant Presunto e Queijo', 'CRO-PQ', 'Folhados', 'cx', 40, 48.0, 79.9, 20],
  ['Croissant Chocolate', 'CRO-CHO', 'Folhados', 'cx', 40, 45.0, 76.9, 20],
  ['Coxinha Frango 30g', 'COX-FRA-30', 'Salgados', 'cx', 100, 39.0, 68.0, 25],
  ['Coxinha Frango Catupiry 30g', 'COX-CAT-30', 'Salgados', 'cx', 100, 44.0, 76.0, 25],
  ['Risoles Carne 30g', 'RIS-CAR-30', 'Salgados', 'cx', 100, 41.0, 71.0, 25],
  ['Risoles Queijo 30g', 'RIS-QUE-30', 'Salgados', 'cx', 100, 40.0, 69.0, 25],
  ['Empada Frango', 'EMP-FRA', 'Assados', 'cx', 50, 38.0, 64.0, 20],
  ['Empada Palmito', 'EMP-PAL', 'Assados', 'cx', 50, 42.0, 72.0, 20],
  ['Pastel Forno Carne', 'PAS-CAR', 'Assados', 'cx', 60, 46.0, 78.0, 20],
  ['Pastel Forno Queijo', 'PAS-QUE', 'Assados', 'cx', 60, 44.0, 74.0, 20],
  ['Mini Pizza Calabresa', 'PIZ-CAL', 'Pizzas', 'cx', 36, 52.0, 89.0, 15],
  ['Mini Pizza Mussarela', 'PIZ-MUS', 'Pizzas', 'cx', 36, 50.0, 85.0, 15],
  ['Esfiha Carne', 'ESF-CAR', 'Assados', 'cx', 80, 49.0, 82.0, 18],
  ['Esfiha Frango', 'ESF-FRA', 'Assados', 'cx', 80, 47.0, 79.0, 18],
  ['Pao Doce Creme', 'PDO-CRE', 'Doces', 'cx', 60, 35.0, 62.0, 22],
  ['Sonho Congelado', 'SON-CON', 'Doces', 'cx', 50, 37.0, 65.0, 20],
] as const;

function daysAgo(days: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

function futureDays(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

async function reset() {
  await prisma.auditLog.deleteMany();
  await prisma.aiAgentLog.deleteMany();
  await prisma.whatsAppMessage.deleteMany();
  await prisma.whatsAppConversation.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.routeStop.deleteMany();
  await prisma.route.deleteMany();
  await prisma.visit.deleteMany();
  await prisma.stockMovement.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.mapPin.deleteMany();
  await prisma.stock.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.sellerProfile.deleteMany();
  await prisma.product.deleteMany();
  await prisma.warehouse.deleteMany();
  await prisma.user.deleteMany();
}

async function main() {
  await reset();

  const admin = await prisma.user.create({
    data: {
      name: 'Admin Operacional',
      email: 'admin@op.local',
      phone: '5553999000001',
      role: 'ADMIN',
      region: 'Todas',
    },
  });

  const gestores = await Promise.all(
    ['Gestora Pelotas', 'Gestor Litoral'].map((name, index) =>
      prisma.user.create({
        data: {
          name,
          email: `gestor${index + 1}@op.local`,
          phone: `555399900001${index}`,
          role: 'GESTOR',
          region: index === 0 ? 'Pelotas' : 'Rio Grande',
        },
      }),
    ),
  );

  const sellers = await Promise.all(
    Array.from({ length: 5 }).map(async (_, index) => {
      const region = regions[index % regions.length]!;
      const user = await prisma.user.create({
        data: {
          name: `Vendedor ${index + 1}`,
          email: `vendedor${index + 1}@op.local`,
          phone: `55539991000${index + 1}`,
          role: 'VENDEDOR',
          region,
        },
      });
      await prisma.sellerProfile.create({
        data: {
          userId: user.id,
          region,
          commissionRate: new Prisma.Decimal(2.5 + index * 0.25),
        },
      });
      return user;
    }),
  );

  await Promise.all(
    [
      { name: 'Financeiro OP', email: 'financeiro@op.local', role: 'FINANCEIRO' as const },
      { name: 'Suporte OP', email: 'suporte@op.local', role: 'SUPORTE' as const },
    ].map((user) =>
      prisma.user.create({
        data: {
          ...user,
          phone: '5553999200000',
          region: 'Todas',
        },
      }),
    ),
  );

  const products = await Promise.all(
    productSeed.map(([name, sku, category, unit, packageQuantity, costPrice, salePrice, minimumStock]) =>
      prisma.product.create({
        data: {
          name,
          sku,
          category,
          unit,
          packageQuantity,
          costPrice,
          salePrice,
          minimumStock,
          description: `${name} pronto para distribuicao congelada.`,
          imageUrl: `https://placehold.co/600x400?text=${encodeURIComponent(name)}`,
        },
      }),
    ),
  );

  const warehouse = await prisma.warehouse.create({
    data: {
      name: 'Deposito Central OP',
      address: 'Av. Bento Goncalves, 3200 - Pelotas/RS',
      latitude: -31.7427,
      longitude: -52.3444,
    },
  });

  await Promise.all(
    products.map((product, index) =>
      prisma.stock.create({
        data: {
          productId: product.id,
          warehouseId: warehouse.id,
          quantity: 220 + index * 8,
          reservedQuantity: index % 4 === 0 ? 12 : 0,
        },
      }),
    ),
  );

  const customerTypes = ['PADARIA', 'MERCADO', 'RESTAURANTE', 'LANCHERIA', 'HOTEL', 'OUTRO'] as const;
  const customerStatuses = ['ACTIVE', 'ACTIVE', 'ACTIVE', 'PROSPECT', 'LEAD', 'INACTIVE'] as const;
  const cities = [
    ['Pelotas', 'RS', -31.765, -52.337],
    ['Rio Grande', 'RS', -32.035, -52.099],
    ['Sao Lourenco do Sul', 'RS', -31.365, -51.978],
    ['Camaqua', 'RS', -30.852, -51.812],
    ['Capao do Leao', 'RS', -31.764, -52.488],
  ] as const;

  const customers = await Promise.all(
    Array.from({ length: 30 }).map((_, index) => {
      const seller = sellers[index % sellers.length]!;
      const [city, state, lat, lng] = cities[index % cities.length]!;
      const latitude = lat + (index % 6) * 0.012;
      const longitude = lng - (index % 5) * 0.009;
      return prisma.customer.create({
        data: {
          companyName: `Cliente Congelados ${String(index + 1).padStart(2, '0')} Ltda`,
          tradeName: `Ponto ${String(index + 1).padStart(2, '0')}`,
          document: `0000000000${String(index + 1).padStart(4, '0')}`,
          stateRegistration: `ISENTO-${index + 1}`,
          responsibleName: `Responsavel ${index + 1}`,
          phone: `55539993${String(index).padStart(4, '0')}`,
          whatsapp: `55539998${String(index).padStart(4, '0')}`,
          email: `cliente${index + 1}@example.com`,
          addressStreet: 'Rua Comercial',
          addressNumber: `${100 + index}`,
          addressDistrict: 'Centro',
          addressCity: city,
          addressState: state,
          addressZip: `960${String(index).padStart(5, '0')}`,
          latitude,
          longitude,
          customerType: customerTypes[index % customerTypes.length]!,
          status: customerStatuses[index % customerStatuses.length]!,
          assignedSellerId: seller.id,
          whatsappConsent: index % 3 !== 0,
          whatsappConsentAt: index % 3 !== 0 ? daysAgo(120 - index) : null,
          notes: index % 5 === 0 ? 'Cliente sensivel a prazo de entrega.' : null,
        },
      });
    }),
  );

  await Promise.all(
    customers.map((customer, index) =>
      prisma.mapPin.create({
        data: {
          title: customer.tradeName ?? customer.companyName,
          description: `Pin comercial de ${customer.companyName}`,
          type: index % 5 === 0 ? 'LEAD' : 'CLIENTE',
          latitude: customer.latitude ?? -31.765,
          longitude: customer.longitude ?? -52.337,
          address: `${customer.addressStreet}, ${customer.addressNumber} - ${customer.addressCity}`,
          isPublic: index % 4 !== 0,
          createdById: customer.assignedSellerId,
          customerId: customer.id,
          metadata: { source: 'seed', priority: index % 3 === 0 ? 'high' : 'normal' },
        },
      }),
    ),
  );

  await Promise.all(
    Array.from({ length: 8 }).map((_, index) =>
      prisma.mapPin.create({
        data: {
          title: `Oportunidade ${index + 1}`,
          description: 'Ponto identificado em prospeccao de campo.',
          type: index % 2 === 0 ? 'OPORTUNIDADE' : 'CONCORRENTE',
          latitude: -31.74 + index * 0.018,
          longitude: -52.35 + index * 0.012,
          address: 'Area comercial mapeada',
          isPublic: true,
          createdById: sellers[index % sellers.length]!.id,
          metadata: { potential: 700 + index * 120 },
        },
      }),
    ),
  );

  for (let index = 0; index < 24; index += 1) {
    const customer = customers[index % customers.length]!;
    const sellerId = customer.assignedSellerId ?? sellers[index % sellers.length]!.id;
    const selectedProducts = [products[index % products.length]!, products[(index + 3) % products.length]!];
    const itemInputs = selectedProducts.map((product, itemIndex) => {
      const quantity = 2 + ((index + itemIndex) % 5);
      const unitPrice = Number(product.salePrice);
      const discount = itemIndex === 0 && index % 6 === 0 ? 5 : 0;
      return {
        productId: product.id,
        quantity,
        unitPrice,
        discount,
        total: quantity * unitPrice - discount,
      };
    });
    const subtotal = itemInputs.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const discount = itemInputs.reduce((sum, item) => sum + item.discount, 0);
    const total = subtotal - discount;
    const status = index % 7 === 0 ? 'SENT' : index % 5 === 0 ? 'APPROVED' : 'DELIVERED';

    const order = await prisma.order.create({
      data: {
        customerId: customer.id,
        sellerId,
        status,
        paymentStatus: status === 'DELIVERED' && index % 4 !== 0 ? 'PAID' : 'PENDING',
        subtotal,
        discount,
        total,
        deliveryDate: status === 'DELIVERED' ? daysAgo(index + 1) : futureDays(2 + (index % 5)),
        notes: index % 6 === 0 ? 'Pedido com desconto comercial autorizado.' : null,
        items: {
          create: itemInputs,
        },
      },
    });

    await prisma.payment.create({
      data: {
        orderId: order.id,
        customerId: customer.id,
        amount: total,
        dueDate: futureDays(7 + (index % 12)),
        paidAt: order.paymentStatus === 'PAID' ? daysAgo(index) : null,
        status: order.paymentStatus === 'PAID' ? 'PAID' : 'PENDING',
        method: index % 2 === 0 ? 'PIX' : 'BOLETO',
      },
    });
  }

  await Promise.all(
    customers.slice(0, 18).map((customer, index) =>
      prisma.visit.create({
        data: {
          customerId: customer.id,
          sellerId: customer.assignedSellerId ?? sellers[index % sellers.length]!.id,
          visitDate: daysAgo(index * 2),
          latitude: customer.latitude ?? -31.765,
          longitude: customer.longitude ?? -52.337,
          objective: index % 2 === 0 ? 'Reposicao e relacionamento' : 'Prospeccao',
          result: index % 3 === 0 ? 'Pedido sugerido' : 'Cliente acompanhado',
          notes: 'Visita registrada pelo seed para demonstracao.',
          nextAction: index % 3 === 0 ? 'Enviar proposta de mix semanal' : 'Retornar em 15 dias',
          nextVisitDate: futureDays(10 + index),
        },
      }),
    ),
  );

  const route = await prisma.route.create({
    data: {
      sellerId: sellers[0]!.id,
      date: new Date(),
      name: 'Rota Pelotas Centro',
      status: 'PLANNED',
      stops: {
        create: customers.slice(0, 5).map((customer, index) => ({
          customerId: customer.id,
          sequence: index + 1,
          estimatedArrival: futureDays(0),
          visited: index < 2,
          notes: index < 2 ? 'Cliente ja visitado no periodo da manha.' : null,
        })),
      },
    },
  });

  const conversation = await prisma.whatsAppConversation.create({
    data: {
      customerId: customers[0]!.id,
      phone: customers[0]!.whatsapp!,
      status: 'OPEN',
      assignedUserId: gestores[0]!.id,
      lastMessageAt: new Date(),
      messages: {
        create: [
          {
            direction: 'INBOUND',
            senderName: customers[0]!.responsibleName,
            phone: customers[0]!.whatsapp!,
            messageType: 'TEXT',
            content: 'Bom dia, voces tem pao de queijo disponivel?',
          },
          {
            direction: 'OUTBOUND',
            senderName: 'Agente OP',
            phone: customers[0]!.whatsapp!,
            messageType: 'TEXT',
            content: 'Bom dia! Temos disponibilidade. Posso verificar o melhor mix para sua loja.',
          },
        ],
      },
    },
  });

  await prisma.aiAgentLog.create({
    data: {
      conversationId: conversation.id,
      input: 'Bom dia, voces tem pao de queijo disponivel?',
      output: 'Resposta segura com consulta de catalogo.',
      intent: 'duvida_produto',
      confidence: 0.92,
      escalatedToHuman: false,
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: admin.id,
      action: 'SEED_COMPLETED',
      entity: 'Database',
      entityId: 'seed',
      newValue: {
        users: sellers.length + gestores.length + 3,
        customers: customers.length,
        products: products.length,
        routeId: route.id,
      },
    },
  });

  console.log('Seed concluido com dados comerciais ficticios.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
