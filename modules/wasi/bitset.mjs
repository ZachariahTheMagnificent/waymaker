import { OutOfBitsetRangeError } from "./errors.mjs";

export function newBitset(name, ...bits) {
    return class {
        static name = name;
        static bits = bits;

        static fromStrings(...bits) {
            const value = bits.map(bit => {
                const iBit = this.bits.indexOf(bit);

                if (iBit < 0) {
                    throw new OutOfBitsetRangeError(this.name, bit);
                }

                return iBit;
            })
                .reduce((total, iBit) => total | (0x01n << BigInt(iBit)), 0n);

            return new this(value);
        }

        value;

        constructor(value) {
            this.value = BigInt(value);

            Object.defineProperties(this, Object.fromEntries(this.constructor.bits.map((bit, iBit) => [bit, {
                get: () => Boolean(this.value & (0x01n << BigInt(iBit))),
                set: (value) => {
                    const bitPattern = 0x01n << BigInt(iBit);
                    if (value) {
                        this.value |= bitPattern;
                    } else {
                        this.value &= ~(0x01n << BigInt(iBit));
                    }
                },
            }])));
        }

        toString() {
            return JSON.stringify(Object.fromEntries(this.constructor.bits.map(
                bit => [bit, this[bit]]
            )));
        }

        valueOf() {
            return this.value;
        }
    };
}