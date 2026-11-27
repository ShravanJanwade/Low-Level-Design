package boundedblockingqueue;

/** Where a blocking queue keeps its items. The store alone decides which item comes out next; the queue's lock guards it. */
interface ItemStore<E> {
    void add(E item);

    E removeNext();

    int size();
}
