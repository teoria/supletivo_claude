with source as (
    select * from {{ source('shop', 'orders') }}
)

select
    id as order_id,
    customer_id,
    status,
    amount as amount_cents,
    created_at
from source
