from django.db import models


class Product(models.Model):

    CATEGORY_CHOICES = [
        ('clothes', 'Одежда'),
        ('shoes', 'Обувь'),
        ('accessories', 'Аксессуары'),
    ]

    name = models.CharField(max_length=200, verbose_name='Название')
    category = models.CharField(
        max_length=50,
        choices=CATEGORY_CHOICES,
        verbose_name='Категория'
    )
    description = models.TextField(verbose_name='Описание')
    price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        verbose_name='Цена'
    )
    image = models.URLField(blank=True, verbose_name='Ссылка на фото')
    available = models.BooleanField(default=True, verbose_name='В наличии')

    def __str__(self):
        return self.name

    class Meta:
        verbose_name = 'Товар'
        verbose_name_plural = 'Товары'


class Order(models.Model):
    customer_name = models.CharField(
        max_length=150,
        verbose_name='Имя покупателя'
    )

    phone = models.CharField(
        max_length=30,
        verbose_name='Номер телефона'
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Дата заказа'
    )

    def __str__(self):
        return f'Заказ №{self.id} — {self.customer_name}'

    class Meta:
        verbose_name = 'Заказ'
        verbose_name_plural = 'Заказы'


class OrderItem(models.Model):
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='items'
    )

    product = models.ForeignKey(
        Product,
        on_delete=models.PROTECT
    )

    quantity = models.PositiveIntegerField(default=1)

    price = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    def __str__(self):
        return self.product.name


