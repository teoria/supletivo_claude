with orders as (
    select * from {{ ref('stg_shop__orders') }}
)

select
    order_id,
    customer_id,
    status,
    amount_cents / 100.0 as amount_usd,
    cast(created_at as date) as order_date
from orders
