
import json

from django.shortcuts import render, get_object_or_404
from django.http import JsonResponse
from django.views.decorators.http import require_POST
from django.db import transaction

from .models import Product, Order, OrderItem


def home(request):
    products = Product.objects.filter(
        available=True
    ).order_by('-id')[:4]

    return render(request, 'shop/home.html', {
        'products': products
    })


def catalog(request):
    products = Product.objects.filter(available=True)

    return render(request, 'shop/catalog.html', {
        'products': products
    })


def cart(request):
    return render(request, 'shop/cart.html')


def checkout(request):
    return render(request, 'shop/checkout.html')


def order_success(request):
    return render(request, 'shop/order_success.html')


@require_POST
def create_order(request):
    try:
        data = json.loads(request.body)

        customer_name = data.get('name', '').strip()
        phone = data.get('phone', '').strip()
        items = data.get('items', [])

        if not customer_name or not phone:
            return JsonResponse({
                'success': False,
                'message': 'Заполните имя и номер телефона.'
            }, status=400)

        if not items:
            return JsonResponse({
                'success': False,
                'message': 'Корзина пуста.'
            }, status=400)

        if len(customer_name) > 150 or len(phone) > 30:
            return JsonResponse({
                'success': False,
                'message': 'Слишком длинные данные.'
            }, status=400)

        with transaction.atomic():
            order = Order.objects.create(
                customer_name=customer_name,
                phone=phone
            )

            for item in items:
                product = Product.objects.get(
                    id=int(item['id']),
                    available=True
                )

                quantity = int(item['quantity'])

                if quantity < 1 or quantity > 100:
                    raise ValueError(
                        'Некорректное количество товара.'
                    )

                OrderItem.objects.create(
                    order=order,
                    product=product,
                    quantity=quantity,
                    price=product.price
                )

        return JsonResponse({
            'success': True,
            'message': f'Заказ №{order.id} успешно оформлен!'
        })

    except (ValueError, TypeError, KeyError, json.JSONDecodeError):
        return JsonResponse({
            'success': False,
            'message': 'Проверьте данные заказа.'
        }, status=400)

    except Product.DoesNotExist:
        return JsonResponse({
            'success': False,
            'message': 'Один из товаров больше недоступен.'
        }, status=400)


def product_detail(request, product_id):
    
    product = get_object_or_404(
        Product,
        id=product_id,
        available=True
    )

    return render(
        request,
        'shop/product_detail.html',
        {'product': product}
    )
