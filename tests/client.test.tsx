// @vitest-environment happy-dom
import van, { type ChildDom } from "vanjs-core";
import { expect, test, describe } from "vite-plus/test";
import { A } from "@vanjs/router";
import { styleToString } from "../client/index.mjs";

describe(`Test client-side JSX`, () => {
  test(`Test regular tags`, async () => {
    const spanRef = van.state<{ current: HTMLSpanElement }>();
    const className = van.state("one");
    const spanPadding = van.state("0px");
    const spanStyle = { margin: "0", padding: spanPadding } as unknown as JSX.CSSProperties;
    const divData = () => "yes";
    const myButton = (
      <button
        id="my-button"
        onClick={async () => (className.val += " two")}
        data-test
        style="border: 1px solid red"
        class={className}
      >
        Click Me
      </button>
    ) as HTMLButtonElement;

    const myDiv = (
      <div
        id="my-div"
        data-attr={divData}
        data-test={false}
        style={() => "margin: 0"}
        class={className}
      >
        <span ref={spanRef} style={spanStyle}>
          Hi
        </span>{" "}
        VanJS
        <A href="/">Test Link</A>
      </div>
    ) as any;

    const Component = () => {
      return [myButton, myDiv];
    };

    van.add(document.body, (<Component />) as HTMLElement[]);

    expect(document.body.innerText).to.contain("Click Me");

    myButton.click();
    await new Promise((res) => setTimeout(res, 17));
    expect(myButton.className).to.contain("two");
    expect(spanRef?.val?.current.tagName).toEqual("SPAN");
  });

  test(`Test styleToString kebab cache hit`, () => {
    const style = { fontSize: "16px", backgroundColor: "red" };
    const first = styleToString(style);
    const second = styleToString(style);
    expect(first).to.equal("font-size:16px;background-color:red;");
    expect(second).to.equal(first);
  });

  test(`Test SVG`, async () => {
    const svg = (
      <svg width="100" height="100">
        <circle cx="50" cy="50" r="40" fill="blue" />
      </svg>
    ) as any;
    const svgWithSVGNS = (
      <svg width="100" height="100" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="40" fill="blue" />
      </svg>
    ) as any;

    expect((svg as SVGAElement).getAttribute("width")).toEqual("100");
    expect((svgWithSVGNS as SVGAElement).getAttribute("xmlns")).toEqual(
      "http://www.w3.org/2000/svg",
    );
  });

  test(`Test fragment`, async () => {
    const Component = () => {
      return (
        // @ts-expect-error - types don't come to tests
        <>
          <h1>Hi VanJS!</h1>
          <p>This is a paragraph</p>
        </>
      );
    };

    van.add(document.body, (<Component />) as ChildDom);
    expect(document.body.innerText).to.contain("Hi VanJS!");
  });
});
