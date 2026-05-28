import { OutOfEnumRangeError } from "./errors.mjs";

export function newEnum(name, ...items) {
    return class {
        static name = name;
        static items = items;

        value;

        static {
            this.items.forEach((item, i) => this[item] = new this(i));
        }

        static fromString(item) {
            const value = this.items.indexOf(item);

            if (value < 0) {
                throw new OutOfEnumRangeError(this.name, item);
            }

            return new this(value);
        }

        constructor(value) {
            if (value >= this.constructor.items.length) {
                throw new OutOfEnumRangeError(this.name, value);
            }

            this.value = value;
        }

        toString() {
            return this.constructor.items[this.value];
        }

        valueOf() {
            return this.value;
        }
    };
}