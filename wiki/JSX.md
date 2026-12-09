# JSX

**JSX transformation** streamlines your workflow — with VanJS you don't have to define tags for every page and component. The feature is enabled by default with minimal runtime compilation. To add TypeScript support, edit your `tsconfig.json`:

```json
{
  "compilerOptions": {
    "jsx": "preserve",
    "jsxImportSource": "@vanjs/jsx"
  }
}
```

> Note: debug mode in VanJS is not compatible with JSX transformation.

## Basic Example

```tsx
// App.tsx
import van from "vanjs-core";

const App = () => {
  const count = van.state(0);
  const btnRef = van.state<{ current: HTMLElement }>();
  return (
    <button ref={btnRef} onClick={() => count.val++}>
      {count}
    </button>
  );
};

const root = document.getElementById("app") as HTMLElement;

// enforce HTMLElement because van.add only recognizes this type
van.add(root, (<App />) as HTMLElement);
```

## Fragment Example

```tsx
// App.tsx
import van from "vanjs-core";

const App = () => {
  const count = van.state(0);
  return (
    <>
      <h3>Count Action</h3>
      <button onClick={() => count.val++}>Count: {count}</button>
    </>
  );
};

const root = document.getElementById("app") as HTMLElement;
van.add(root, (<App />) as HTMLElement);
```

## Style Examples

```tsx
const StyleExample = () => {
  // object style
  const objStyle = {
    color: "blue",
    fontSize: "16px",
  };

  // string style
  const strStyle = "color: red; font-size: 16px;";

  return (
    <>
      <div style={objStyle}>Object Style</div>
      <div style={strStyle}>String Style</div>
    </>
  );
};
```

## Typed Component Example

```tsx
interface Props {
  title: string;
  count?: number;
}

const TypedComponent = ({ title, count = 0 }: Props) => {
  return (
    <div>
      <h1>{title}</h1>
      <p>Count: {count}</p>
    </div>
  );
};

// Usage
const App = () => {
  return <TypedComponent title="Hello" count={5} />;
};
```

## SVG Example

```tsx
import van from "vanjs-core";

const App = () => {
  return (
    <>
      <h1>SVG Example</h1>
      <svg width={100} height={100} xmlns="http://www.w3.org/2000/svg">
        <circle cx={50} cy={50} r={40} fill="blue" />
      </svg>
    </>
  );
};
```

## MathML Example

```tsx
import van from "vanjs-core";

const App = () => {
  return (
    <>
      <h1>Quadratic Formula Example</h1>
      <math display="block">
        <mrow>
          <mi>x</mi>
          <mo>=</mo>
          <mfrac>
            <mrow>
              <mo>−</mo>
              <mi>b</mi>
              <mo>±</mo>
              <msqrt>
                <msup>
                  <mi>b</mi>
                  <mn>2</mn>
                </msup>
                <mo>−</mo>
                <mn>4</mn>
                <mi>a</mi>
                <mi>c</mi>
              </msqrt>
            </mrow>
            <mrow>
              <mn>2</mn>
              <mi>a</mi>
            </mrow>
          </mfrac>
        </mrow>
      </math>
    </>
  );
};
```

## Form Example

```tsx
// Form.tsx
import van from "vanjs-core";

const Form = () => {
  const username = van.state("");
  const email = van.state("");

  const handleSubmit = (e: Event) => {
    e.preventDefault();
    console.log("Form submitted:", {
      username: username.val,
      email: email.val,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label for="username">Username:</label>
        <input
          id="username"
          type="text"
          value={username.val}
          onInput={(e) => (username.val = e.target.value)}
        />
      </div>

      <div>
        <label for="email">Email:</label>
        <input
          id="email"
          type="email"
          value={email.val}
          onInput={(e) => (email.val = e.target.value)}
        />
      </div>

      <button type="submit">Submit</button>
    </form>
  );
};

const root = document.getElementById("app") as HTMLElement;
van.add(root, (<Form />) as HTMLElement);
```

## VanJS JSX Components

Sometimes you want components that work in both classic VanJS and JSX. A good example is the [anchor component](https://github.com/thednp/vite-plugin-vanjs/blob/master/router/a.mjs).

```ts
// src/components/MyComponent.ts
import van from "vanjs-core";
import { type ChildDom } from "vanjs-core";

type MyComponentProps = {
  children: ChildDom[];
  // ...others
};

export const MyComponent = (
  { children, ...rest }: MyComponentProps = {}, // children for JSX usage
  ...otherChildren: ChildDom[] // otherChildren for classic VanJS
) => {
  // for JSX, filter out undefined props
  const props = Object.fromEntries(
    Object.entries(rest || {}).filter(([, val]) => val !== undefined),
  );

  // return any van.tags instance — VanJS spreads children itself
  return van.tags.div(props, children || otherChildren);
};
```

**Usage with JSX:**

```tsx
// src/routes/Home.tsx
import { MyComponent } from "../components/MyComponent";

export const Page = () => {
  return (
    <>
      <h1>Hello VanJS!</h1>
      <MyComponent>This is a child node.</MyComponent>
    </>
  );
};
```

**Usage without JSX:**

```ts
// src/routes/Home.ts
import van from "vanjs-core";
import { MyComponent } from "../components/MyComponent";

export const Page = () => {
  const { h1 } = van.tags;

  return [h1("Hello VanJS!"), MyComponent({}, "This is a child node.")];
};
```

## Notes

- You may need to enforce a TypeScript type via `as` depending on who renders your component
- Like other frameworks, use `ref` as a `van.state` instance — access the element via `ref.val.current`
- Similar to SolidJS (unlike React), use `class` instead of `className`, `for` instead of `htmlFor`
- `style` accepts both an object and a string, handled by the plugin at runtime
- JSX Fragments (`<>...</>`) return their children as an array — the router flattens nested arrays automatically
- For JSX starter templates, check out [create-vanjs](https://github.com/thednp/create-vanjs)
