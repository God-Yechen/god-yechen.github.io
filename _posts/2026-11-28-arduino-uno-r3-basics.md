---
title: "Arduino Uno R3 入门：从接线到读出第一组数据"
date: 2026-12-11 00:00:00 +0800
categories: [教程]
description: "用物理实验竞赛里的差压传感器做例子，把一组读数送到电脑上。"
description_style: quote
toc: true
---

第一次用 Arduino，可以先给自己定个小目标，比如让电脑显示一组传感器读数。我在物理实验竞赛里用过 Arduino Uno R3，整个项目要测压强、倾角和温度。这篇先拿压强测量举例，从接线开始，直到在串口监视器里看到第一组数据。
{: .prose-paragraph }

## 一、先想清楚要测什么

确定要测什么，才好选传感器。我这里用 **MPX5010DP** 测两个气口之间的压差。它输出的是模拟电压，**ADS1115** 把这个电压转换成数字，Arduino 再把读数发给电脑。
{: .prose-paragraph }

前期整理方案时，我和 AI 讨论过 ADC0832，后面的项目程序用了 ADS1115。下面的接线和示例程序都按 ADS1115 写。入门时先看看传感器的输出电压能不能读到，之后再处理压差换算、校零和数据导出。
{: .prose-paragraph }

![物理实验竞赛项目的装置与串口观察界面](/assets/img/posts/2026-11-28-arduino-uno-r3-basics/experiment-bench.png)
{: .article-image style="max-width: min(100%, 36rem); margin-inline: auto;" }

## 二、准备硬件和软件

- **硬件**使用 Arduino Uno R3、MPX5010DP 差压传感器、支持 5 V 供电和逻辑电平的 ADS1115 模块、面包板、杜邦线，以及一根能传数据的 USB 线。
- **软件**从 Arduino 官方网站下载并安装 Arduino IDE 2。进入 IDE 左侧的「库管理」，搜索并安装 **Adafruit ADS1X15**。[Arduino IDE 官方下载](https://www.arduino.cc/en/software)

![本次使用的 Arduino Uno R3 开发板](/assets/img/posts/2026-11-28-arduino-uno-r3-basics/arduino-uno-r3.png)
{: .article-image style="max-width: min(100%, 25rem); margin-inline: auto;" }

![Arduino IDE 左侧的库管理器和搜索框](/assets/img/posts/2026-11-28-arduino-uno-r3-basics/library-manager.png)
{: .article-image style="max-width: min(100%, 43rem); margin-inline: auto;" }

## 三、先断电，再接线

最开始我会把器件的完整型号、想测的量和希望看到的输出一起告诉 AI，让它先列一张接线表。接线之前，我会对照手上模块的丝印和资料，再核对一遍电源、信号电平和引脚。下面是这份入门示例的接线。
{: .prose-paragraph }

| 器件引脚 | 接到哪里 |
| --- | --- |
| ADS1115 模块的供电脚（按模块标识确认 VIN 或 VDD） | Uno 的 5V |
| ADS1115 的 GND | Uno 的 GND |
| ADS1115 的 SDA | Uno 的 A4（SDA） |
| ADS1115 的 SCL | Uno 的 A5（SCL） |
| ADS1115 的 ADDR（模块有引出时） | GND，对应 I²C 地址 `0x48` |
| MPX5010DP 的 1 脚 VOUT | ADS1115 的 A0 / AIN0 |
| MPX5010DP 的 2 脚 GND | Uno 的 GND |
| MPX5010DP 的 3 脚 VS | Uno 的 5V |

三块器件要共地。表里的 **ADS1115 A0** 是模数转换器的输入，**Uno A4** 是 I²C 的数据线。裸传感器先按资料认清 1 脚方向，并按手册的典型电路接好去耦和输出滤波。若用的是带转接板的版本，按照转接板自己的引脚标识接线。[Uno R3 引脚图](https://docs.arduino.cc/resources/pinouts/A000066-full-pinout.pdf) · [ADS1115 模块引脚](https://learn.adafruit.com/adafruit-4-channel-adc-breakouts/pinouts) · [MPX5010DP 数据手册](https://www.st.com/resource/en/datasheet/mpx5010dp.pdf)
{: .prose-paragraph }

![竞赛装置里的接线实物，包含完整项目使用的器件](/assets/img/posts/2026-11-28-arduino-uno-r3-basics/project-wiring.png)
{: .article-image style="max-width: min(100%, 26rem); margin-inline: auto;" }

## 四、上传程序，读出第一组数据

### 1. 选择开发板和端口

接好线后，用 USB 数据线把板子连到电脑。在 Arduino IDE 里新建草图，选择 **Arduino Uno** 和这块板子对应的端口。Windows 下端口一般显示为 `COM` 加一个数字，可以拔插一次对照列表。找不到端口时，先确认 USB 线支持数据传输，再核对兼容板是否需要它对应的驱动。[Arduino 官方的开发板与端口说明](https://support.arduino.cc/hc/en-us/articles/4406856349970-Select-board-and-port-in-Arduino-IDE)

![在 Arduino IDE 里选择 Arduino Uno 和对应的串口](/assets/img/posts/2026-11-28-arduino-uno-r3-basics/board-and-port.png)
{: .article-image style="max-width: min(100%, 38rem); margin-inline: auto;" }

### 2. 验证并上传

把下面这段入门示例粘贴进草图。左上角的 **√** 用来验证并编译，**向右箭头**用来上传到开发板。

![Arduino IDE 左上角的验证与上传按钮](/assets/img/posts/2026-11-28-arduino-uno-r3-basics/verify-and-upload.png)
{: .article-image style="max-width: min(100%, 43rem); margin-inline: auto;" }

```cpp
#include <Adafruit_ADS1X15.h>

Adafruit_ADS1115 adc;

void setup() {
  Serial.begin(9600);

  if (!adc.begin(0x48)) {
    Serial.println(F("ADS1115 not found. Check wiring and address."));
    while (true) {
      delay(1000);
    }
  }

  adc.setGain(GAIN_TWOTHIRDS);
}

void loop() {
  const int16_t raw = adc.readADC_SingleEnded(0);
  const float volts = adc.computeVolts(raw);

  Serial.print(F("ADC: "));
  Serial.print(raw);
  Serial.print(F(" | Voltage: "));
  Serial.print(volts, 4);
  Serial.println(F(" V"));
  delay(500);
}
```

### 3. 打开串口监视器

上传完成后，打开「串口监视器」，把波特率选为 **9600**。正常情况下，每半秒会出现一行 `ADC` 原始值和以 `V` 为单位的电压。若提示找不到 ADS1115，先核对 SDA、SCL、共地和地址。看到读数后，可以在传感器量程内小幅改变气压差，观察电压有没有跟着变化。

![竞赛项目在 Arduino IDE 串口监视器中输出压差和电压](/assets/img/posts/2026-11-28-arduino-uno-r3-basics/serial-monitor-project.png)
{: .article-image style="max-width: min(100%, 52rem); margin-inline: auto;" }

上面是竞赛程序的运行截图。我在完整项目里还做了校零和压差换算，所以图里会同时出现 `Pressure` 和电压。这篇的小目标是先把电压读出来。走通这一步之后，再加倾角、温度，或者把数据存成表格，就有地方下手了。
{: .prose-paragraph }
