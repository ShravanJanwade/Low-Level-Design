package dailygrind.till;

/** One drink on an order. It only holds data; other classes do the work. */
public class OrderLine {
    private MenuItem item;
    private Size size;

    public MenuItem getItem() {
        return item;
    }

    public void setItem(MenuItem item) {
        this.item = item;
    }

    public Size getSize() {
        return size;
    }

    public void setSize(Size size) {
        this.size = size;
    }
}
