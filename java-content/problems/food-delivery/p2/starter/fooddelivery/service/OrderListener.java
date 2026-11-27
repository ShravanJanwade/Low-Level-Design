package fooddelivery.service;

import fooddelivery.model.Order;

/** Hears about every new order and every change to one, such as a customer's phone or a kitchen screen. Leave this file as it is. */
@FunctionalInterface
public interface OrderListener {
    /** Called after the change, with the order as it now stands. */
    void orderChanged(Order order);
}
