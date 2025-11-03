class HashMap {
    constructor(loadFactor = 0.75, initialCapacity = 16) {
        this.loadFactor = loadFactor;
        this.capacity = initialCapacity;
        this.sizeCount = 0;
        this.buckets = new Array(this.capacity).fill(null).map(() => []); // each bucket is an array of [key, value]
    }

    // Hash function with modulo inside loop to avoid integer overflow for long keys.
    // Produces an index in [0, capacity-1]
    _hashIndex(key) {
        const prime = 31;
        let hash = 0;
        for (let i = 0; i < key.length; i++) {
            hash = (prime * hash + key.charCodeAt(i)) % this.capacity;
        }
        return hash;
    }

    // double capacity and rehash all entries
    _resize() {
        const oldBuckets = this.buckets;
        this.capacity = this.capacity * 2;
        this.buckets = new Array(this.capacity).fill(null).map(() => []);
        this.sizeCount = 0;

        for (const bucket of oldBuckets) {
            for (const [k, v] of bucket) {
                this.set(k, v);
            }
        }
    }

    // set or update key -> value
    set(key, value) {
        if (typeof key !== 'string') {
            throw new TypeError('Only string keys are supported in this HashMap implementation.');
        }

        const idx = this._hashIndex(key);
        const bucket = this.buckets[idx];

        // look for existing key and update
        for (let i = 0; i < bucket.length; i++) {
            if (bucket[i][0] == key) {
                bucket[i][0] = value;
                return;
            }
        }
        // not found: insert
        bucket.push([key, value]);
        this.sizeCount++;
        //check load factor and resize if necessary
        if (this.sizeCount / this.capacity > this.loadFactor) {
            this._resize();
        }
    }

    // get value by key, or null if empty
    get(key) {
        if (typeof key !== 'string') return null;
        const idx = this._hashIndex(key);
        const bucket = this.buckets[idx];
        for (const [k, v] of bucket) {
            if (k === key) return v;
        }
        return null;
    }

    // check presence
    has(key) {
        if (typeof key !== 'string') return false;
        const idx = this._hashIndex(key);
        const bucket = this.buckets[idx];
        for (let i = 0; i < bucket.length; i++) {
            if (bucket[i][0] === key) {
                bucket.splice(i, 1);
                this.sizeCount--;
                return true;
            }
        }
        return false;
    }

    // number of stored keys
    length() {
        return this.sizeCount;
    }

    // remove everything
    clear() {
        this.buckets = new Array(this.capacity).fill(null).map(() => []);
        this.sizeCount = 0;
    }

    // return all keys (with order not guaranteed)
    keys() {
        const arr = [];
        for (const bucket of this.buckets) {
            for (const [k] of bucket) arr.push(k);
        }
        return arr;
    }

    // return all values (order matches keys() iteration order)
    values() {
        const arr = [];
        for (const bucket of this.buckets) {
            for (const [, v] of bucket) arr.push(v);
        }
        return arr;
    }

    // return array of [key, value] pairs
    entries() {
        const arr = [];
        for (const bucket of this.buckets) {
            for (const kv of bucket) arr.push(kv.slice());
        }
        return arr;
    }
}

if (require.main == module) {
    const map = new HashMap();
    map.set('apple', 3);
    map.set('banana', 5);
    map.set('orange', 2);
    map.set('Carlos', 'I am the old value.');

    console.log('has banana?', map.has('banana'));
    console.log('get apple:', map.get('apple'));
    console.log('get missing:', map.get('missing'));
    console.log('length:', map.length());
    console.log('entries:', map.entries());
    console.log('keys:', map.keys());
    console.log('values:', map.values());

    // test collisions and resize by inserting many keys
    for (let i = 0; i < 200; i++) {
        map.set('key_' + i, i);
    }
    console.log('after many inserts, capacity:', map.capacity, 'length:', map.length());
}
