<template>
  <div class="sheet_form">
    <!-- <el-dialog append-to-body :close-on-click-modal="false" :visible="dialogVisible" width="1280px"> -->
    <div id="bom_sheet">
      <div class="el-dialog">
        <!-- 头部 -->
        <div class="sheet_header">
          <div class="options">
            <div class="sheet_num inlineBlock">
              {{
                (form.id ? "" : "新增") +
                (isBom ? "BOM信息" : "报业工单") +
                " " +
                (form.id ? form.code : "")
              }}
            </div>
            <el-button
              :loading="saveable"
              class="opt"
              :disabled="
                form.state !== 'SAVED' &&
                form.state !== '' &&
                form.state !== null
              "
              @click="saveSheet"
            >
              <i :class="saveable ? '' : 'el-icon-folder-opened'" />
              保存
            </el-button>
            <el-button
              v-show="isBom"
              size="mini"
              class="opt"
              icon="el-icon-date"
              @click="showIntervalIssue = true"
              >出版周期
            </el-button>

            <el-button
              v-show="isBom"
              size="mini"
              class="opt"
              @click="showValuation = true"
              >计价配置
            </el-button>

            <el-button
              v-show="!isBom"
              v-permission="['admin', 'work:review']"
              class="opt ml-10"
              :disabled="reviewDisable"
              @click="reviewSheet"
            >
              <i class="el-icon-search" />
              {{ reviewCheck }}
            </el-button>
            <el-button
              v-show="!isBom"
              v-permission="['admin', 'work:append']"
              class="opt ml-10"
              :disabled="
                form.state === '' ||
                form.state === null ||
                form.state === 'SAVED' ||
                form.state === 'REVIEWED' ||
                form.state === 'FINISHED' ||
                form.state === 'DELETED'
              "
              @click="replaceOrder"
            >
              <i class="el-icon-document-add" />
              补单
            </el-button>
            <el-button
              v-show="!isBom"
              v-permission="['admin', 'work:modify']"
              class="opt ml-10"
              :disabled="
                form.state === '' ||
                form.state === null ||
                form.state === 'SAVED' ||
                form.state === 'REVIEWED' ||
                form.state === 'FINISHED' ||
                form.state === 'DELETED'
              "
              @click="modifyOrder"
            >
              <i class="el-icon-document-add" />
              修改
            </el-button>

            <el-popover
              v-model="codeTypeSelectVisible"
              placement="bottom"
              width="140"
              trigger="click"
              @show="getCodeType"
            >
              <ul class="add_popper">
                <li
                  v-for="(item, index) in codeType"
                  :key="index"
                  @click="printClick(item)"
                >
                  {{ item.name }}
                </li>
              </ul>
              <el-button
                slot="reference"
                class="opt ml-10"
                v-show="!isBom"
                :disabled="form.state === '' || form.state === null"
              >
                <i class="el-icon-printer" />
                打印
              </el-button>
            </el-popover>

            <el-button
              v-show="!isBom"
              class="opt ml-10"
              :disabled="
                form.state !== 'SAVED' &&
                form.state !== '' &&
                form.state !== null
              "
              @click="openReorder"
            >
              <i class="el-icon-document-copy" />
              翻单
            </el-button>
            <el-button class="opt ml-10 red_font_weight" @click="handleClose">
              关闭
            </el-button>
            <!-- <el-button type="text" class="tiny_btn ml-10" @click="handleTiny">
              <i class="el-icon-minus" />
            </el-button>
            <el-button type="text" class="close_btn ml-10" @click="handleClose">
              <i class="el-icon-close" />
            </el-button> -->
          </div>
          <div v-if="isBom" class="sheet_info">
            <div class="sheet_info_label fl">BOM编号</div>
            <div id="none_bg_bor_sel" class="order_num_input fl pl-10">
              <el-input
                v-model="form.code"
                size="mini"
                :readonly="form.id !== null && form.id !== ''"
              />
            </div>
            <div v-show="!isBom" class="sheet_info_label fl">版本号</div>
            <div
              v-show="!isBom"
              id="none_bg_bor_sel"
              class="order_num_input fl pl-10"
            >
              <el-input v-model="form.versionNumber" size="mini" />
            </div>
            <div class="sheet_info_label fl red_font">客户名称</div>
            <div class="cus_name_selector fl pl-10" @click="openCusSelecter">
              {{ form.customerName }}
            </div>
            <div class="sheet_info_label fl red_font">联系人</div>
            <div class="order_num_input fl pl-10">
              {{ form.linkman }}
            </div>
            <div class="sheet_info_label fl red_font">联系电话</div>
            <div class="order_num_input fl pl-10">
              {{ form.tel }}
            </div>
            <div id="none_bg_bor_sel" class="sheet_info_label fl">业务员</div>
            <div id="none_bg_bor_sel" class="bus_man_input fl pl-10">
              <el-select
                v-model="form.businessMan"
                :disabled="!editable"
                class="el_compt"
                size="mini"
                placeholder=""
                @visible-change="queryBusManById"
              >
                <el-option
                  v-for="item in businessManList"
                  :key="item.id"
                  :label="item.username"
                  :value="item.username"
                />
              </el-select>
            </div>
            <div v-show="isBom" class="sheet_info_label fl">开单人</div>
            <div v-show="isBom" class="order_man_input fl pl-10">
              {{ form.writeManName }}
            </div>
            <div v-show="isBom" class="sheet_info_label fl">开单时间</div>
            <div v-show="isBom" class="order_time_input fl pl-10">
              {{ form.writeTime }}
            </div>
          </div>

          <div v-else class="sheet_info">
            <div class="sheet_info_label fl">订单号</div>
            <div id="none_bg_bor_sel" class="order_num_input fl pl-10">
              <el-input v-model="form.orderCode" size="mini" />
            </div>
            <div class="sheet_info_label fl red_font">客户名称</div>
            <div class="cus_name_selector fl pl-10" @click="openCusSelecter">
              {{ form.customerName }}
            </div>
            <div id="none_bg_bor_sel" class="sheet_info_label fl">业务员</div>
            <div id="none_bg_bor_sel" class="bus_man_input fl pl-10">
              <el-select
                v-model="form.businessMan"
                :disabled="!editable"
                class="el_compt"
                size="mini"
                placeholder=""
                @visible-change="queryBusManById"
              >
                <el-option
                  v-for="item in businessManList"
                  :key="item.id"
                  :label="item.username"
                  :value="item.username"
                />
              </el-select>
            </div>
            <div class="sheet_info_label fl">跟单员</div>
            <div id="none_bg_bor_sel" class="bus_man_input fl pl-10">
              <el-select
                v-model="form.follower"
                :disabled="!editable"
                class="el_compt"
                size="mini"
                placeholder=""
                @visible-change="queryFowManById"
              >
                <el-option
                  v-for="item in flowManList"
                  :key="item.id"
                  :label="item.username"
                  :value="item.username"
                />
              </el-select>
            </div>
            <div class="sheet_info_label fl">订单开单人</div>
            <div class="order_man_input fl pl-10">
              {{ form.writeManName }}
            </div>
            <div class="sheet_info_label fl">开单时间</div>
            <div class="order_time_input fl pl-10">
              {{ form.writeTime }}
            </div>
          </div>
        </div>
        <!-- BOM传版 -->
        <div v-show="isBom" class="cb_box flex">
          <div class="cb_item flex">
            <div class="cb_label">传版最晚开始时间</div>
            <div class="cb_val">
              <el-time-picker
                v-model="form.transmitPlateBegin"
                size="mini"
                value-format="HH:mm:ss"
                placeholder=""
              />
            </div>
          </div>
          <div class="cb_item flex">
            <div class="cb_label">传版最晚结束时间</div>
            <div class="cb_val">
              <el-time-picker
                v-model="form.transmitPlateEnd"
                size="mini"
                value-format="HH:mm:ss"
                placeholder=""
              />
            </div>
          </div>
          <div class="cb_item flex">
            <div class="cb_label">出版最晚完成时间</div>
            <div class="cb_val">
              <el-time-picker
                v-model="form.printFinishTime"
                size="mini"
                value-format="HH:mm:ss"
                placeholder=""
              />
            </div>
          </div>
        </div>
        <!-- 主体 -->
        <div v-loading="loading" class="flex">
          <!-- 左侧产品信息 -->
          <div class="left_sider">
            <div class="product_info">
              <div id="base_item" class="product_info_base">
                <div class="product_info_title">产品信息</div>
                <div class="base_item">
                  <span>成品类型</span>
                  <div class="base_item_input">
                    <el-select
                      v-model="form.model"
                      :disabled="!editable"
                      class="el_compt"
                      size="mini"
                      value-key="id"
                      placeholder=""
                      @visible-change="queryProductType"
                      @change="prodModleChange"
                    >
                      <el-option
                        v-for="item in productType"
                        :key="item.id"
                        :label="item.name"
                        :value="item"
                        :disabled="!item.enabled"
                      />
                    </el-select>
                  </div>
                </div>
                <div class="base_item">
                  <span>成品名称</span>
                  <div class="base_item_input">
                    <el-input
                      v-model="form.prodName"
                      :readonly="!editable"
                      size="mini"
                      class="el_compt"
                    >
                      <i
                        slot="suffix"
                        style="color: #666"
                        class="el-icon-edit el-input__icon"
                        @click="openMatDialog"
                      />
                    </el-input>
                  </div>
                </div>
                <div class="base_item">
                  <span>成品尺寸</span>
                  <div id="size" class="base_item_input">
                    <el-input
                      v-model="form.prodLength"
                      :readonly="!editable"
                      onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                      onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                      oninput="if(value.length>9)value=value.slice(0,9)"
                      type="number"
                      size="mini"
                      placeholder="长"
                    />
                    ×
                    <el-input
                      v-model="form.prodWidth"
                      :readonly="!editable"
                      onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                      onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                      oninput="if(value.length>9)value=value.slice(0,9)"
                      type="number"
                      size="mini"
                      placeholder="宽"
                    />
                  </div>
                </div>
                <div class="base_item">
                  <span>成品开数</span>
                  <div class="base_item_input">
                    <el-input
                      v-model="form.prodOpen"
                      :readonly="!editable"
                      size="mini"
                      class="el_compt"
                      onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                      onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                      oninput="if(value.length>9)value=value.slice(0,9)"
                      @input="prodOpen($event)"
                      type="number"
                    />
                  </div>
                </div>
                <div class="base_item">
                  <span>订单数量</span>
                  <div class="base_item_input">
                    <el-input
                      v-model="form.orderNumber"
                      :readonly="!editable"
                      size="mini"
                      class="el_compt"
                      onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                      onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                      oninput="if(value.length>9)value=value.slice(0,9)"
                      type="number"
                    />
                  </div>
                </div>
                <div class="base_item">
                  <span>生产数量</span>
                  <div class="base_item_input">
                    <el-input
                      v-model="form.prodNumber"
                      :readonly="!editable"
                      onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                      onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                      oninput="if(value.length>9)value=value.slice(0,9)"
                      type="number"
                      size="mini"
                      class="el_compt"
                      @focus="isCalc = true"
                    />
                  </div>
                </div>
                <div class="base_item">
                  <span>交货时间</span>
                  <div id="el_date" class="base_item_input delivery_time fl">
                    <el-date-picker
                      v-model="form.deliveryTime"
                      :disabled="!editable"
                      size="mini"
                      :editable="false"
                      type="datetime"
                      value-format="yyyy-MM-dd HH:mm:ss"
                      :picker-options="pickerOptions"
                    />
                  </div>
                </div>
                <div class="base_item">
                  <span>版面数量</span>
                  <div class="base_item_input">
                    <el-input
                      v-model="form.plateNumber"
                      :readonly="!editable"
                      size="mini"
                      class="el_compt"
                      onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                      onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                      oninput="if(value.length>9)value=value.slice(0,9)"
                      type="number"
                    />
                  </div>
                </div>
                <div class="base_item">
                  <span>贴报数量</span>
                  <div class="base_item_input">
                    <el-input
                      v-model="form.posterNumber"
                      :readonly="!editable"
                      size="mini"
                      class="el_compt"
                      onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                      onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                      oninput="if(value.length>9)value=value.slice(0,9)"
                      type="number"
                    />
                  </div>
                </div>
                <div class="base_item">
                  <span>客户留样</span>
                  <div class="base_item_input">
                    <el-input
                      v-model="form.customerReservedSample"
                      :readonly="!editable"
                      size="mini"
                      class="el_compt"
                    />
                  </div>
                </div>
                <div class="base_item">
                  <span>内部留样</span>
                  <div class="base_item_input">
                    <el-input
                      v-model="form.interiorReservedSample"
                      :readonly="!editable"
                      size="mini"
                      class="el_compt"
                    />
                  </div>
                </div>
                <div class="base_item">
                  <span>合订本</span>
                  <div class="base_item_input ml-22">
                    <el-input
                      v-model="form.boundVolume"
                      :readonly="!editable"
                      size="mini"
                      class="el_compt"
                    />
                  </div>
                </div>
                <div class="base_item">
                  <span>加印数量</span>
                  <div class="base_item_input ml-22">
                    <el-input
                      v-model="form.addNumber"
                      :readonly="!editable"
                      size="mini"
                      class="el_compt"
                    />
                  </div>
                </div>
                <div class="base_item">
                  <span>传版方式</span>
                  <div class="base_item_input">
                    <el-input
                      v-model="form.transmitPlateType"
                      :readonly="!editable"
                      size="mini"
                      class="el_compt"
                    />
                  </div>
                </div>
                <div class="base_item">
                  <span>客户来源</span>
                  <div class="base_item_input">
                    <!-- <el-input
                    v-model="form.customerSource"
                    :readonly="!editable"
                    size="mini"
                    class="el_compt"
                  /> -->
                    <el-select
                      size="mini"
                      v-model="form.customerSource"
                      class="el_compt"
                    >
                      <el-option
                        v-for="(item, index) in orgion"
                        :key="index"
                        :label="item.label"
                        :value="item.value"
                      >
                      </el-option>
                    </el-select>
                  </div>
                </div>
                <div class="base_item">
                  <span>邮发代码</span>
                  <div class="base_item_input">
                    <el-input
                      v-model="form.emailedCode"
                      :readonly="!editable"
                      size="mini"
                      class="el_compt"
                    />
                  </div>
                </div>
                <div class="base_item">
                  <span>期刊编号</span>
                  <div class="base_item_input">
                    <el-input
                      v-model="form.serialNumber"
                      :readonly="!editable"
                      size="mini"
                      class="el_compt"
                    />
                  </div>
                </div>
                <div class="base_item">
                  <span>交货方式</span>
                  <div id="el_date" class="base_item_input delivery_time fl">
                    <el-input
                      v-model="form.deliveryType"
                      :readonly="!editable"
                      size="mini"
                      class="el_compt"
                    />
                  </div>
                </div>
                <div class="base_item">
                  <span>每件数量</span>
                  <div id="el_date" class="base_item_input delivery_time fl">
                    <el-input
                      v-model="form.eachNumber"
                      :readonly="!editable"
                      size="mini"
                      class="el_compt"
                      type="number"
                    />
                  </div>
                </div>
              </div>
              <div class="pack_info">
                <div id="pack_info_item" class="pack_info_item pack_align">
                  <span class="item_title"> 包装方式 </span>
                  <div class="pack_info_item_input fl">
                    <el-select
                      v-model="form.packId"
                      :disabled="!editable"
                      clearable
                      size="mini"
                      placeholder=""
                      @visible-change="queryPackType"
                    >
                      <el-option
                        v-for="item in packType"
                        :key="item.id"
                        :label="item.name"
                        :value="item.id"
                      />
                    </el-select>
                  </div>
                </div>
                <div id="pack_info_item" class="pack_info_item">
                  <span class="item_title"> 包装备注 </span>
                  <div class="pack_info_item_input_area">
                    <el-input
                      v-model="form.packRemark"
                      :readonly="!editable"
                      size="mini"
                      :rows="2"
                      type="textarea"
                      resize="vertical"
                    />
                  </div>
                </div>
                <div v-show="!isBom" id="pack_info_item" class="pack_info_item">
                  <span class="item_title"> 备注信息 </span>
                  <div class="pack_info_item_input_area">
                    <el-input
                      v-model="form.workRemark"
                      :readonly="!editable"
                      size="mini"
                      :rows="2"
                      type="textarea"
                      resize="vertical"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <!-- 右侧部件 -->
          <div class="right_sider fl ml-15">
            <!-- tabs标签页 -->
            <div id="part_tabs_box" class="part_tabs_box">
              <el-tabs
                v-model="activeTabVal"
                type="card"
                :closable="editable"
                @tab-remove="removeTab"
                @tab-click="clickTab"
              >
                <el-tab-pane
                  v-for="item in form.parts"
                  :key="item.id"
                  :label="item.name"
                  :name="item.id"
                />
              </el-tabs>
              <div class="tabs_option">
                <!-- 按钮新增 -->
                <el-tooltip
                  :disabled="!tooltipDisabled"
                  class="item"
                  effect="dark"
                  content="创建部件"
                  placement="top"
                >
                  <el-popover
                    v-model="popoverVisible"
                    :disabled="!editable"
                    placement="bottom"
                    width="140"
                    trigger="click"
                    @show="showAddPart"
                  >
                    <ul class="add_popper">
                      <li
                        v-for="(item, index) in prodModel.parts"
                        :key="index"
                        :class="{ part_checked: item.selected }"
                        @click="partCheck(item)"
                      >
                        {{ item.name }}
                      </li>
                    </ul>
                    <div class="add_popper_btn_box">
                      <el-button
                        size="mini"
                        class="add_popper_btn"
                        @click="sureAddPart"
                        >确定</el-button
                      >
                    </div>
                    <el-button
                      slot="reference"
                      type="success"
                      class="tab_btn btn_add"
                      >+</el-button
                    >
                  </el-popover>
                </el-tooltip>
                <!-- 按钮复制 -->
                <el-tooltip
                  :disabled="!tooltipDisabled"
                  class="item"
                  effect="dark"
                  content="复制"
                  placement="top"
                >
                  <el-button
                    type="primary"
                    class="tab_btn btn_copy"
                    @click="partCopy"
                    ><i class="el-icon-document-copy" />
                  </el-button>
                </el-tooltip>
                <!-- sop -->
                <el-tooltip
                  :disabled="!tooltipDisabled"
                  class="item"
                  effect="dark"
                  content="sop"
                  placement="top"
                >
                  <el-button
                    type="primary"
                    class="tab_btn btn_sop"
                    @click="procSop"
                    ><i class="el-icon-s-help" />
                  </el-button>
                </el-tooltip>
                <!-- 上传按钮 -->
                <el-tooltip
                  :disabled="!tooltipDisabled"
                  class="item"
                  effect="dark"
                  content="上传"
                  placement="top"
                >
                  <el-button
                    type="primary"
                    class="tab_btn btn_copy"
                    @click="uploadFile"
                    ><i class="el-icon-upload" />
                  </el-button>
                </el-tooltip>
              </div>
            </div>
            <div class="part-block" style="position: relative">
              <!-- 遮罩 避免没有部件时用户进行操作导致的一系列问题 -->
              <div
                v-show="!form.parts || form.parts.length === 0"
                class="part-block-mask"
                style="
                  position: absolute;
                  width: 100%;
                  height: 100%;
                  left: 0;
                  top: 0;
                  backgroundcolor: #ccc;
                  z-index: 10;
                  opacity: 0.5;
                "
              />
              <!-- 部件头部信息 -->
              <div id="part_info" class="part_info">
                <div class="part_info_item">
                  <div class="part_info_item_label">部件名称</div>
                  <div class="part_info_item_input">
                    <el-input
                      v-model="currentTab.name"
                      :readonly="!editable"
                      class="el_compt"
                      size="mini"
                    />
                  </div>
                </div>
                <div class="part_info_item">
                  <div class="part_info_item_label">本次生产数</div>
                  <div
                    id="none_bg_bor_sel"
                    class="part_info_item_input"
                    style="width: 100px"
                  >
                    <el-input
                      v-model="currentTab.productNumber"
                      :readonly="!editable"
                      onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                      onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                      oninput="if(value.length>9)value=value.slice(0,9)"
                      type="number"
                      class="el_compt"
                      size="mini"
                      @focus="isCalc = true"
                      @blur="machFinishNumber"
                    />
                  </div>
                </div>
                <div class="part_info_item">
                  <div class="part_info_item_label red_font">拼版策略</div>
                  <div class="part_info_item_input">
                    <el-select
                      v-model="currentTab.pasteupType"
                      :disabled="!editable"
                      class="el_compt"
                      size="mini"
                      placeholder=""
                      @change="pasteupTypeChange"
                    >
                      <el-option
                        v-for="item in pasteupType"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value"
                      />
                    </el-select>
                  </div>
                </div>
                <div class="part_info_item">
                  <div class="part_info_item_label red_font">制版方式</div>
                  <div class="part_info_item_input">
                    <el-select
                      v-model="currentTab.plateId"
                      :disabled="!editable"
                      class="el_compt"
                      size="mini"
                      placeholder=""
                    >
                      <el-option
                        v-for="item in plateType"
                        :key="item.id"
                        :label="item.name"
                        :value="item.id"
                      />
                    </el-select>
                  </div>
                </div>

                <div class="part_info_item">
                  <div class="part_info_item_label red_font">纸路</div>
                  <div class="part_info_item_input">
                    <el-select
                      v-model="currentTab.paperRoad"
                      :disabled="!editable"
                      class="el_compt"
                      size="mini"
                      placeholder=""
                    >
                      <el-option
                        v-for="item in paperRoad"
                        :key="item.id"
                        :label="item.name"
                        :value="item.id"
                      />
                    </el-select>
                  </div>
                </div>
              </div>
              <!-- 印前框 -->
              <div class="prepress_box process_box">
                <div class="left_option">
                  <label> 印前</label>
                  <columnEditor
                    :table-column="prepressColumn"
                    table-type="prepress"
                    @refreshColumn="refreshColumn"
                  />
                  <i
                    class="el-icon-edit-outline option"
                    @click="
                      openProcessDialog(currentTab.prepressDtos, 'PREPRESS')
                    "
                  />
                </div>
                <div id="proc_table" class="process_table">
                  <el-table
                    id="none_bg_bor_sel"
                    ref="processTable"
                    size="mini"
                    stripe
                    :data="currentTab.prepressDtos"
                    style="width: 100%"
                    height="132px"
                    max-height="132px"
                    @select="handleSelectionChange"
                    @select-all="
                      handleSelectAll($event, currentTab.prepressDtos)
                    "
                  >
                    <el-table-column type="selection" width="35" />
                    <template v-for="(item, index) in prepressColumn">
                      <el-table-column
                        v-if="item.display"
                        :key="index"
                        :prop="item.field"
                        :label="item.title"
                        label-class-name="test"
                        :width="
                          index === prepressColumn.length - 1
                            ? null
                            : item.width
                        "
                        align="center"
                      >
                        <template slot-scope="scope">
                          <!-- 工艺名称 -->
                          <el-input
                            v-if="item.field === 'processName'"
                            v-model="scope.row.processName"
                            size="mini"
                            readonly
                          />
                          <el-checkbox
                            v-else-if="item.field === 'out'"
                            v-model="scope.row.out"
                            :disabled="!editable"
                          />
                          <el-checkbox
                            v-else-if="item.field === 'qc'"
                            v-model="scope.row.qc"
                            :disabled="!editable"
                          />
                          <el-checkbox
                            v-else-if="item.field === 'prod'"
                            v-model="scope.row.prod"
                            :disabled="!editable"
                          />
                          <!-- 页数 -->
                          <el-input
                            v-else-if="item.field === 'pageNumber'"
                            v-model="scope.row.pageNumber"
                            :readonly="!editable"
                            onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                            onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                            type="number"
                            oninput="if(value.length>9)value=value.slice(0,9)"
                            :step="2"
                            size="mini"
                            @focus="isCalc = true"
                            @blur="pageNumChange(scope.row)"
                          />
                          <!-- 拼版数 -->
                          <el-input
                            v-else-if="item.field === 'spellNumber'"
                            v-model="scope.row.spellNumber"
                            :readonly="!editable"
                            onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                            onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                            type="number"
                            oninput="if(value.length>9)value=value.slice(0,9)"
                            size="mini"
                            @focus="isCalc = true"
                            @blur="spellNumberChange(scope.row)"
                          />
                          <!-- 套数 -->
                          <el-input
                            v-else-if="item.field === 'setNumber'"
                            v-model="scope.row.setNumber"
                            :readonly="!editable"
                            onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                            onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                            size="mini"
                            type="number"
                            oninput="if(value.length>9)value=value.slice(0,9)"
                            @focus="isCalc = true"
                            @blur="setNumberChange(scope.row)"
                          />
                          <!-- 联拼数 -->
                          <el-input
                            v-else-if="item.field === 'comboNumber'"
                            v-model="scope.row.comboNumber"
                            :readonly="!editable"
                            onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                            onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                            size="mini"
                            type="number"
                            oninput="if(value.length>9)value=value.slice(0,9)"
                            @focus="isCalc = true"
                            @blur="comboNumberChange()"
                          />
                          <!-- 版数 -->
                          <el-input
                            v-else-if="item.field === 'formeNumber'"
                            v-model="scope.row.formeNumber"
                            :readonly="!editable"
                            onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                            onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                            size="mini"
                            type="number"
                            oninput="if(value.length>9)value=value.slice(0,9)"
                          />
                          <!-- 其他 -->
                          <el-input
                            v-else
                            v-model="scope.row[scope.column.property]"
                            :readonly="!editable"
                            size="mini"
                          />
                        </template>
                        <template
                          v-if="item.field === 'comboNumber'"
                          slot="header"
                        >
                          <span class="red_font">联拼数</span>
                        </template>
                      </el-table-column>
                    </template>
                  </el-table>
                  <div class="archive_info">
                    <div class="archive_info_item beizhu">
                      <span>印前备注</span>
                      <div id="none_bg_bor_sel" class="archive_info_item_input">
                        <el-input
                          v-model="currentTab.prepressRemark"
                          size="mini"
                          :readonly="!editable"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <!-- 印刷框 -->
              <div class="print_box process_box">
                <div class="left_option">
                  <label>印刷</label>
                  <columnEditor
                    :table-column="printColumn"
                    table-type="print"
                    @refreshColumn="refreshColumn"
                  />
                  <i
                    class="el-icon-edit-outline option"
                    @click="openProcessDialog(currentTab.printDtos, 'PRINT')"
                  />
                  <!-- <i class="el-icon-video-pause option trans" /> -->
                </div>
                <div id="proc_table" class="process_table">
                  <el-table
                    id="table"
                    ref="printTable"
                    size="mini"
                    stripe
                    :data="currentTab.printDtos"
                    style="width: 100%"
                    height="132px"
                    max-height="132px"
                    @select="handleSelectionChange"
                    @select-all="handleSelectAll($event, currentTab.printDtos)"
                  >
                    <el-table-column type="selection" width="35" />
                    <template v-for="(item, index) in printColumn">
                      <el-table-column
                        v-if="item.display"
                        :key="index"
                        :prop="item.field"
                        :label="item.title"
                        label-class-name="red_font"
                        :width="
                          index === printColumn.length - 1 ? null : item.width
                        "
                        align="center"
                      >
                        <template slot-scope="scope">
                          <!-- 工艺名称 -->
                          <div
                            v-if="item.field === 'processName'"
                            id="none_bg_bor_sel"
                          >
                            <el-input
                              v-model="scope.row.processName"
                              size="mini"
                              readonly
                            />
                          </div>
                          <!-- 印机选择 -->
                          <div
                            v-else-if="item.field === 'machineId'"
                            class="mach_box"
                          >
                            <el-tooltip
                              :disabled="!tooltipDisabled"
                              class="item"
                              effect="dark"
                              :content="
                                scope.row.lockMach
                                  ? '解锁印机排程'
                                  : '锁定印机排程'
                              "
                              placement="top"
                            >
                              <el-button
                                size="mini"
                                type="text"
                                @click="machLock(scope.row)"
                              >
                                {{ scope.row.lockMach ? "🔑" : "🔒" }}
                              </el-button>
                            </el-tooltip>
                            <el-select
                              v-model="scope.row.machineObj"
                              :disabled="
                                (scope.row.lockMach
                                  ? scope.row.lockMach
                                  : false) || !editable
                              "
                              size="mini"
                              placeholder="请选择"
                              style="width: 92%"
                              value-key="id"
                              popper-class="double_select_container w250"
                              @visible-change="machineSelectVisible"
                              @change="
                                selectMachine($event, scope.row, scope.$index)
                              "
                            >
                              <div class="select_header">
                                <span>设备</span>
                                <span class="fr">产能空闲</span>
                              </div>
                              <el-option
                                v-for="(ele, idxs) in currentMachines"
                                :key="idxs"
                                :label="ele.name"
                                :value="ele"
                              >
                                <span class="fl">{{ ele.name }}</span>
                                <span
                                  class="fr"
                                  style="color: #8492a6; font-size: 12px"
                                  >{{ ele.workEndTime }}</span
                                >
                              </el-option>
                            </el-select>
                          </div>
                          <!-- 中下刀 -->
                          <div v-else-if="item.field === 'belowCentreKnife'">
                            <el-checkbox
                              v-model="scope.row.belowCentreKnife"
                              :disabled="!editable"
                              @change="checkBoxChange(scope.row)"
                            />
                          </div>
                          <!-- 甩长 -->
                          <div v-else-if="item.field === 'rollLength'">
                            <el-input
                              v-model="scope.row.rollLength"
                              size="mini"
                              type="number"
                              oninput="if(value.length>9)value=value.slice(0,9)"
                              @blur="lengthChange(scope.$index)"
                            />
                          </div>
                          <!-- 外协 -->
                          <div v-else-if="item.field === 'out'">
                            <el-checkbox
                              v-model="scope.row.out"
                              :disabled="!editable"
                            />
                          </div>
                          <!-- 质检 -->
                          <div v-else-if="item.field === 'qc'">
                            <el-checkbox
                              v-model="scope.row.qc"
                              :disabled="!editable"
                            />
                          </div>
                          <!-- 正面印色 -->
                          <div v-else-if="item.field === 'front'" class="flex">
                            <!-- 印色 -->
                            <el-tooltip
                              class="item"
                              :disabled="
                                !scope.row.frontC ||
                                scope.row.frontC.length === 0
                              "
                              effect="dark"
                              :content="
                                scope.row.frontC
                                  ? scope.row.frontC.join(',')
                                  : ''
                              "
                              placement="top"
                            >
                              <el-select
                                v-model="scope.row.frontC"
                                :disabled="!editable"
                                size="mini"
                                multiple
                                popper-class="double_select_container w100"
                                placeholder="请选择"
                                @change="colorSelect($event, scope.row)"
                              >
                                <span
                                  class="print_color_slt"
                                  @click="frontCselectAll(scope.row)"
                                  >全选</span
                                >
                                <el-option
                                  v-for="ele in colours"
                                  :key="ele.value"
                                  :label="ele.label"
                                  :value="ele.value"
                                />
                              </el-select>
                            </el-tooltip>
                            <!-- 专色 -->
                            <el-tooltip
                              class="item"
                              :disabled="
                                !scope.row.frontSc ||
                                scope.row.frontSc.length === 0
                              "
                              effect="dark"
                              :content="
                                scope.row.frontSc
                                  ? scope.row.frontSc.join(',')
                                  : ''
                              "
                              placement="top"
                            >
                              <!--  <el-select
                            v-model="scope.row.frontSc"
                            :disabled="!editable"
                            size="mini"
                            multiple
                            clearble
                            default-first-option
                            placeholder="请选择"
                            @change="spColorSelect($event, scope.row)"
                          >
                            <el-option
                              v-for="ele in spcColors"
                              :key="ele.id"
                              :label="ele.name"
                              :value="ele.name"
                            />
                          </el-select> -->
                              <el-select
                                v-model="scope.row.frontSc"
                                size="mini"
                                multiple
                                clearble
                                default-first-option
                                placeholder="请选择"
                                @change="colorSelect($event, scope.row)"
                              >
                                <div>
                                  <el-input
                                    v-model.trim="newSpcColor"
                                    size="mini"
                                    type="text"
                                    style="margin: 0 20px; width: 82%"
                                    @keyup.enter.native="addOption"
                                  >
                                    <i
                                      slot="suffix"
                                      class="el-icon-check select_input_icon"
                                      @click="addOption"
                                    />
                                  </el-input>
                                </div>
                                <el-option
                                  :label="colorPointTxt"
                                  value="none"
                                  disabled
                                  :class="{ color_repeat: colorRepeat }"
                                />
                                <el-option
                                  v-for="ele in spcColors"
                                  :key="ele.id"
                                  :label="ele.name"
                                  :value="ele.name"
                                />
                              </el-select>
                            </el-tooltip>
                          </div>
                          <!-- 反面印色 -->
                          <div
                            v-else-if="
                              item.field === 'back' &&
                              currentTab.pasteupType !== 'SINGLE'
                            "
                            class="flex"
                          >
                            <!-- 印色 -->
                            <el-tooltip
                              class="item"
                              :disabled="
                                !scope.row.backC || scope.row.backC.length === 0
                              "
                              effect="dark"
                              :content="
                                scope.row.backC ? scope.row.backC.join(',') : ''
                              "
                              placement="top"
                            >
                              <el-select
                                v-model="scope.row.backC"
                                :disabled="!editable"
                                size="mini"
                                multiple
                                popper-class="double_select_container w100"
                                placeholder="请选择"
                                @change="colorSelect($event, scope.row)"
                              >
                                <span
                                  class="print_color_slt"
                                  @click="backCselectAll(scope.row)"
                                  >全选</span
                                >
                                <el-option
                                  v-for="ele in colours"
                                  :key="ele.value"
                                  :label="ele.label"
                                  :value="ele.value"
                                />
                              </el-select>
                            </el-tooltip>
                            <!-- 专色 -->
                            <el-tooltip
                              class="item"
                              :disabled="
                                !scope.row.backSc ||
                                scope.row.backSc.length === 0
                              "
                              effect="dark"
                              :content="
                                scope.row.backSc
                                  ? scope.row.backSc.join(',')
                                  : ''
                              "
                              placement="top"
                            >
                              <!-- <el-select
                            v-model="scope.row.backSc"
                            :disabled="!editable"
                            size="mini"
                            multiple
                            clearble
                            default-first-option
                            placeholder="请选择"
                            @change="colorSelect"
                          >
                            <el-option
                              v-for="ele in spcColors"
                              :key="ele.id"
                              :label="ele.name"
                              :value="ele.name"
                            />
                          </el-select> -->
                              <el-select
                                v-model="scope.row.backSc"
                                size="mini"
                                multiple
                                clearble
                                default-first-option
                                placeholder="请选择"
                                @change="colorSelect($event, scope.row)"
                              >
                                <div>
                                  <el-input
                                    v-model.trim="newSpcColor"
                                    size="mini"
                                    type="text"
                                    style="margin: 0 20px; width: 82%"
                                    @keyup.enter.native="addOption"
                                  >
                                    <i
                                      slot="suffix"
                                      class="el-icon-check select_input_icon"
                                      @click="addOption"
                                    />
                                  </el-input>
                                </div>
                                <el-option
                                  :label="colorPointTxt"
                                  value="none"
                                  disabled
                                  :class="{ color_repeat: colorRepeat }"
                                />
                                <el-option
                                  v-for="ele in spcColors"
                                  :key="ele.id"
                                  :label="ele.name"
                                  :value="ele.name"
                                />
                              </el-select>
                            </el-tooltip>
                          </div>
                          <!-- 印损 -->
                          <div
                            v-else-if="item.field === 'printLoss'"
                            id="none_bg_bor_sel"
                          >
                            <el-input
                              v-model="scope.row.printLoss"
                              :readonly="!editable"
                              onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                              onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                              size="mini"
                              style="width: 70%"
                              oninput="if(value.length>9)value=value.slice(0,9)"
                              type="number"
                              @focus="isCalc = true"
                              @blur="printLossChange(scope.row)"
                            />
                            <span>*{{ currentTab.postNum || 1 }}</span>
                          </div>
                          <!-- 下机小料数 -->
                          <div
                            v-else-if="item.field === 'machFinishNumber'"
                            id="none_bg_bor_sel"
                          >
                            <el-input
                              v-model="scope.row.machFinishNumber"
                              onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                              onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                              size="mini"
                              :readonly="autoCalc || !editable"
                              oninput="if(value.length>9)value=value.slice(0,9)"
                              type="number"
                              style="width: 70%"
                            />
                            <span>*{{ currentTab.postNum || 1 }}</span>
                          </div>
                          <!-- 装损 -->
                          <div
                            v-else-if="item.field === 'postprintLoss'"
                            id="none_bg_bor_sel"
                          >
                            <el-input
                              v-model="scope.row.postprintLoss"
                              readonly
                              size="mini"
                            />
                          </div>
                          <!-- 标准工时 -->
                          <div
                            v-else-if="item.field === 'stdTime'"
                            id="none_bg_bor_sel"
                          >
                            <el-input
                              v-model="scope.row.stdTime"
                              :readonly="!editable"
                              onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                              onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                              oninput="if(value.length>9)value=value.slice(0,9)"
                              type="number"
                              size="mini"
                            />
                          </div>
                          <!-- 印次 -->
                          <div
                            v-else-if="item.field === 'times'"
                            id="none_bg_bor_sel"
                          >
                            <el-input
                              v-model="scope.row.times"
                              readonly
                              type="number"
                              size="mini"
                              style="width: 70%"
                            />
                            <span>*{{ currentTab.postNum || 1 }}</span>
                          </div>
                          <!-- 版面数量 -->
                          <div v-else-if="item.field === 'plateNumber'">
                            <el-input
                              v-model="scope.row.plateNumber"
                              size="mini"
                              type="number"
                              oninput="if(value.length>9)value=value.slice(0,9)"
                            />
                          </div>
                          <!-- 其他输入框 -->
                          <div v-else id="none_bg_bor_sel">
                            <el-input
                              v-model="scope.row[scope.column.property]"
                              :readonly="!editable"
                              size="mini"
                            />
                          </div>
                        </template>
                      </el-table-column>
                    </template>
                  </el-table>
                  <div class="archive_info">
                    <div class="archive_info_item beizhu">
                      <span>印刷备注</span>
                      <div id="none_bg_bor_sel" class="archive_info_item_input">
                        <el-input
                          v-model="currentTab.printRemark"
                          size="mini"
                          :readonly="!editable"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <!-- 用料框 -->
              <div class="materials_bom_box process_box">
                <div class="left_option">
                  <label>用料</label>
                  <columnEditor
                    :table-column="materialsColumn"
                    table-type="materials"
                    @refreshColumn="refreshColumn"
                  />
                  <i
                    class="el-icon-circle-plus-outline option"
                    @click="addMatrialItem"
                  />
                  <i
                    class="el-icon-remove-outline option"
                    @click="delMatrialItem"
                  />
                </div>
                <div id="proc_table" class="process_table">
                  <el-table
                    id="table"
                    ref="matTable"
                    size="mini"
                    stripe
                    :data="form.materials"
                    style="width: 100%"
                    max-height="154px"
                    height="154px"
                    highlight-current-row
                    @current-change="handleCurrentChange"
                  >
                    <template v-for="(item, index) in materialsColumn">
                      <el-table-column
                        v-if="item.display"
                        :key="index"
                        :prop="item.field"
                        :label="item.title"
                        :width="
                          index === materialsColumn.length - 1
                            ? null
                            : item.width
                        "
                        align="center"
                      >
                        <template slot-scope="scope">
                          <!-- 项目下拉 -->
                          <div v-if="item.field === 'workMaterial'">
                            <el-select
                              v-model="scope.row.workMaterial"
                              :disabled="!editable"
                              size="mini"
                              placeholder=""
                            >
                              <el-option
                                v-for="ele in matType"
                                :key="ele.value"
                                :label="ele.label"
                                :value="ele.value"
                              />
                            </el-select>
                          </div>
                          <!-- 部件名称下拉 -->
                          <div v-else-if="item.field === 'partName'">
                            <el-select
                              v-model="scope.row.partObj"
                              :disabled="!editable"
                              clearable
                              size="mini"
                              value-key="name"
                              placeholder=""
                              @change="partNameChange($event, scope.row)"
                            >
                              <el-option
                                v-for="ele in form.parts"
                                :key="ele.name"
                                :label="ele.name"
                                :value="ele"
                              />
                            </el-select>
                          </div>
                          <!-- 物料名称选择 -->
                          <div v-else-if="item.field === 'materialName'">
                            <el-input
                              v-model="scope.row.materialName"
                              readonly
                              size="mini"
                              placeholder=""
                              @click.native="
                                openMaterialDialog(scope.row, scope.$index)
                              "
                            />
                          </div>
                          <!-- 复卷 -->
                          <div v-else-if="item.field === 'rollCut'">
                            <el-checkbox
                              v-model="scope.row.rollCut"
                              :disabled="!editable"
                            />
                          </div>
                          <!-- 丝流 -->
                          <div
                            v-else-if="item.field === 'silkFlow'"
                            class="flex"
                          >
                            <el-select
                              v-model="scope.row.silkFlowLw"
                              :disabled="!editable"
                              size="mini"
                              placeholder=""
                            >
                              <el-option
                                v-for="ele in silkFlowLw"
                                :key="ele.value"
                                :label="ele.label"
                                :value="ele.value"
                              />
                            </el-select>
                            <el-select
                              v-model="scope.row.silkFlowHv"
                              :disabled="!editable"
                              size="mini"
                              placeholder=""
                            >
                              <el-option
                                v-for="ele in silkFlowHv"
                                :key="ele.value"
                                :label="ele.label"
                                :value="ele.value"
                              />
                            </el-select>
                          </div>
                          <!-- 要求到货时间 -->
                          <div
                            v-else-if="item.field === 'requiredTime'"
                            id="el_date"
                          >
                            <el-date-picker
                              v-model="scope.row.requiredTime"
                              :disabled="!editable"
                              size="mini"
                              type="date"
                              value-format="yyyy-MM-dd "
                              :picker-options="pickerOptions"
                            />
                          </div>
                          <!-- 计划数 -->
                          <div
                            v-else-if="item.field === 'planNumber'"
                            id="none_bg_bor_sel"
                          >
                            <el-input
                              v-model="scope.row.planNumber"
                              :readonly="!editable"
                              onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                              onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                              oninput="if(value.length>9)value=value.slice(0,9)"
                              type="number"
                              size="mini"
                            />
                          </div>
                          <!-- 出库 -->
                          <div v-else-if="item.field === 'isOutStorage'">
                            <el-checkbox
                              v-model="scope.row.isOutStorage"
                              :disabled="!editable"
                            />
                          </div>
                          <!-- 普通输入框 -->
                          <div v-else id="none_bg_bor_sel">
                            <el-input
                              v-model="scope.row[scope.column.property]"
                              :readonly="
                                item.field === 'planNumber' ||
                                item.field === 'meterNumber' ||
                                item.field === 'materialSize' ||
                                item.field === 'materialUnit' ||
                                !editable
                              "
                              size="mini"
                            />
                          </div>
                        </template>
                      </el-table-column>
                    </template>
                  </el-table>
                  <div class="archive_info">
                    <div class="archive_info_item beizhu">
                      <span>用料备注</span>
                      <div id="none_bg_bor_sel" class="archive_info_item_input">
                        <el-input
                          v-model="form.materialRemark"
                          size="mini"
                          :readonly="!editable"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <template v-if="showCuser">
      <customerSelecter ref="cuser" :showCuser.sync="showCuser" />
    </template>
    <materialSelect
      ref="matser"
      :mat-type="workMaterial"
      :material-type-id="materialTypeId"
    />
    <processSelector ref="prcstr" :mach-process-list="currentTableData" />
    <uploadForm ref="fileform" :work-sheet="workSheet" />
    <dieModelSelect ref="dieser" />
    <reorder ref="reorder" :new-form="form" />
    <subDialog ref="subDialog" />
    <sopDialog ref="sopDialog" />

    <interval-issue
      :issue-data="form.publicationCycles ? form.publicationCycles : []"
      :show-interval-issue.sync="showIntervalIssue"
      @receive="receive"
    />

    <valuation
      :show-valuation.sync="showValuation"
      :valuationData="form.bomPricingConfigDto ? form.bomPricingConfigDto : {}"
      :spcColors="spcColors"
      @valuation="valuation"
    />

    <el-dialog
      append-to-body
      :close-on-click-modal="false"
      :visible="matDialogVisible"
      width="800px"
      :before-close="closeMatDialog"
    >
      <matDialog
        :multiple="false"
        :material-type="['PRODUCT']"
        :work-type="'pricing'"
        @reception="reception"
      />
    </el-dialog>
  </div>
</template>

<script>
import FormSheet from "./methods/form";
export default FormSheet;
</script>
<style lang="scss" scoped>
@import "./style/scoped.scss";
</style>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-input-number .el-input__inner {
  text-align: left;
}
</style>

<style rel="stylesheet/scss" lang="scss">
@import "./style/cover.scss";
</style>
