import { describe, expect, it } from "vitest";

import { translateToDialect } from "@/lib/dialects";

describe("translateToDialect", () => {
  it("Kastamonu için örnek kelime kurallarını uygular", () => {
    const result = translateToDialect("Merhaba arkadaşım, çok güzel.", "kastamonu");

    expect(result.text).toBe("Merhaba gardaşım, epey güzel.");
  });

  it("Siirt için çok dilli örnek sözcükleri kullanır", () => {
    const result = translateToDialect("Merhaba arkadaşım, bu çok güzel.", "siirt");

    expect(result.text).toBe("Silav heval, bu gelek xweş.");
  });

  it("Karadeniz için cümle kalıbını ve büyük harfi korur", () => {
    const result = translateToDialect("Nasılsın? Ne yapıyorsun? Çok güzel.", "karadeniz");

    expect(result.text).toBe("Nasılsun? Ne ediyorsun da? Fena güzel.");
  });

  it("Ege için yöresel kalıpları uygular", () => {
    const result = translateToDialect("Nasılsın? Ne yapıyorsun? Çok güzel.", "ege");

    expect(result.text).toBe("Nasılsın gari? N'apıyon? Acayip güzel.");
  });

  it("yöre notunu kopyalanabilir çıktının sonuna ekler", () => {
    const result = translateToDialect("Çok güzel.", "ege");

    expect(result.output).toBe(`${result.text}\n\n${result.note}`);
    expect(
      result.output.endsWith(
        "Yöre notu: Ege’den ‘gari’ ve ‘n’apıyon’ gibi samimi söyleyişler eklendi.",
      ),
    ).toBe(true);
  });

  it("boş metin için boş çıktı döndürür", () => {
    expect(translateToDialect("   ", "kastamonu")).toEqual({ text: "", note: "", output: "" });
  });
});
