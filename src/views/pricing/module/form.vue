<template>
  <div class="sheet_form">
    <el-dialog
      id="nuclear_sheet"
      append-to-body
      :close-on-click-modal="false"
      :before-close="crud.cancelCU"
      :visible="crud.status.cu > 0"
      width="1280px"
    >
      <!-- 头部 -->
      <div class="sheet_header">
        <div class="options">
          <el-button
            class="opt "
            :loading="saveable"
            :disabled="
              form.state !== 'SAVED' && form.state !== '' && form.state !== null
            "
            @click="saveSheet"
          >
            <i :class="saveable ? '' : 'el-icon-folder-opened'" />
            保存
          </el-button>
          <el-button
            v-permission="['admin', 'work:review']"
            class="opt  ml-10"
            :disabled="reviewDisable"
            @click="reviewSheet"
          >
            <i class="el-icon-search" />
            {{ reviewCheck }}
          </el-button>

          <el-button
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
            修改</el-button>

          <!-- <el-popover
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
              :disabled="form.state === '' || form.state === null"
            >
              <i class="el-icon-printer" />
              打印</el-button
            >
          </el-popover> -->

          <el-button
            class="opt ml-10"
            :disabled="
              form.state !== 'SAVED' && form.state !== '' && form.state !== null
            "
            @click="openReorder"
          >
            <i class="el-icon-document-copy" />
            翻单</el-button>
          <!--<el-button
            class="opt ml-10"
            :disabled="
              form.state === '' ||
                form.state === null ||
                form.businessType !== 'BOOK' ||
                form.state === 'SUBMITTED' ||
                form.state === 'REVIEWED' ||
                form.state === 'FINISHED' ||
                form.state === 'DELETED'
            "
            @click="subEdition"
          >
            <i class="el-icon-menu" />
            分版</el-button>-->
          <el-button class="opt ml-10" @click="nuclearPrice">
            <i class="el-icon-document-copy" />
            核价</el-button>
          <el-button type="text" class="close_btn ml-10" @click="crud.cancelCU">
            <i class="el-icon-close" />
          </el-button>
        </div>
        <div class="sheet_info">
          <div class="sheet_info_label fl">
            核价单号
          </div>
          <div id="none_bg_bor_sel" class="order_num_input fl pl-10">
            <el-input v-model="form.code" size="mini" readonly />
          </div>
          <div class="sheet_info_label fl red_font">
            客户名称
          </div>
          <div class="cus_name_selector fl pl-10" @click="openCusSelecter">
            {{ form.customerName }}
          </div>
          <div id="none_bg_bor_sel" class="sheet_info_label fl">
            业务员
          </div>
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

          <div class="sheet_info_label fl">
            核价时间
          </div>
          <div class="order_time_input fl pl-10">
            {{ form.reviewTime }}
          </div>
        </div>
      </div>
      <div class="flex">
        <!-- 左侧产品信息 -->
        <div class="left_sider ">
          <div class="product_info">
            <div id="base_item" class="product_info_base">
              <div class="product_info_title">
                产品信息
              </div>
              <div class="base_item">
                <span>成品类型</span>
                <div class="base_item_input ">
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
                <div class="base_item_input  ">
                  <el-input
                    v-model="form.prodName"
                    readonly
                    size="mini"
                    class="el_compt"
                  >
                    <i
                      slot="suffix"
                      style="color:#666"
                      class="el-icon-edit el-input__icon"
                      @click="openMatDialog"
                    />
                  </el-input>
                </div>
              </div>
              <div class="base_item">
                <span>成品尺寸</span>
                <div id="size" class="base_item_input ">
                  
                  <el-input v-model="form.prodSpec" :readonly='true' size="mini" class="el_compt" type="text" />
                  <!-- <el-input
                    v-model="form.prodLength"
                    :readonly="true"
                    oninput="if(value.length>9)value=value.slice(0,9)"
                    type="number"
                    size="mini"
                    placeholder="长"
                  />
                  ×
                  <el-input
                    v-model="form.prodWidth"
                    :readonly="true"
                    oninput="if(value.length>9)value=value.slice(0,9)"
                    type="number"
                    size="mini"
                    placeholder="宽"
                  />
                  <span v-if="form.businessType === 'PACKING'">×</span>
                  <el-input
                    v-if="form.businessType === 'PACKING'"
                    v-model="form.prodHeight"
                    :readonly="true"
                    oninput="if(value.length>9)value=value.slice(0,9)"
                    type="number"
                    size="mini"
                    placeholder="高"
                  /> -->
                </div>
              </div>
              <div v-show="form.businessType !== 'PACKING'" class="base_item">
                <span>成品开数</span>
                <div class="base_item_input ">
                  <el-input
                    v-model="form.prodOpen"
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
                <span>订单数量</span>
                <div class="base_item_input  ">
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
                <span>确认单价</span>
                <div class="base_item_input  ">
                  <el-input
                    v-model="form.price"
                    :readonly="!editable"
                    size="mini"
                    class="el_compt"
                    oninput="if(value.length>9)value=value.slice(0,9)"
                    type="number"
                  />
                </div>
                <!-- onkeyup="this.value = this.value.replace(/[^\d.]/g,'');" -->
              </div>
              <div v-if="form.businessType !== 'PACKING'" class="base_item">
                <span>总页数</span>
                <div class="base_item_input ml-22  ">
                  <el-input
                    v-model="form.page"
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
                <span>交货时间</span>
                <div id="el_date" class="base_item_input  delivery_time fl">
                  <el-date-picker
                    v-model="form.deliveryTime"
                    :disabled="!editable"
                    size="mini"
                    type="datetime"
                    value-format="yyyy-MM-dd HH:mm:ss"
                    :picker-options="pickerOptions"
                  />
                </div>
              </div>
            </div>
            <div class="product_type">
              <div class="type_label fl">
                <span>印刷标准</span>
                <span>打样方式</span>
              </div>
              <div id="pro_sel_box" class="type_select_box fl">
                <div class="type_select_box_item">
                  <!-- 印刷标准 -->
                  <el-select
                    v-model="form.printRuleId"
                    :disabled="!editable"
                    size="mini"
                    placeholder=""
                    clearable
                    @visible-change="queryPrintRule"
                  >
                    <el-option
                      v-for="item in printRule"
                      :key="item.id"
                      :label="item.name"
                      :value="item.id"
                    />
                  </el-select>
                </div>
                <div class="type_select_box_item">
                  <!-- 打样 -->
                  <el-select
                    v-model="form.proofingId"
                    :disabled="!editable"
                    clearable
                    size="mini"
                    placeholder=""
                    @visible-change="queryProofing"
                  >
                    <el-option
                      v-for="item in proofing"
                      :key="item.id"
                      :label="item.name"
                      :value="item.id"
                    />
                  </el-select>
                </div>
              </div>
            </div>
            <div class="pack_info">
              <div id="pack_info_item" class="pack_info_item pack_align">
                <span class="item_title">
                  包装方式
                </span>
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
              <div
                v-show="form.businessType === 'BOOK'"
                id="pack_info_item"
                class="pack_info_item pack_align"
              >
                <span class="item_title">
                  质量级别
                </span>
                <div class="pack_info_item_input fl">
                  <el-select
                    v-model="form.qualityGradeId"
                    :disabled="!editable"
                    clearable
                    size="mini"
                    placeholder=""
                    @visible-change="queryQcLevel"
                  >
                    <el-option
                      v-for="item in qcLevel"
                      :key="item.id"
                      :label="item.name"
                      :value="item.id"
                    />
                  </el-select>
                </div>
              </div>
              <div id="pack_info_item" class="pack_info_item pack_align">
                <span class="item_title">
                  每箱数量
                </span>
                <div class="pack_info_item_input fl">
                  <el-input
                    v-model="form.boxNumber"
                    :readonly="!editable"
                    size="mini"
                    oninput="value=value.replace(/[^\d]/g,'')"
                  />
                </div>
              </div>
              <div
                v-show="form.businessType === 'BOOK'"
                id="pack_info_item"
                class="pack_info_item pack_align"
              >
                <span class="item_title">
                  书号
                </span>
                <div class="pack_info_item_input fl">
                  <el-input
                    v-model="form.bookNumber"
                    :readonly="!editable"
                    type="number"
                    size="mini"
                    onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                    onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                    oninput="if(value.length>9)value=value.slice(0,9)"
                  />
                </div>
              </div>
              <div
                v-show="form.businessType === 'BOOK'"
                id="pack_info_item"
                class="pack_info_item pack_align"
              >
                <span class="item_title">
                  审批号
                </span>
                <div class="pack_info_item_input fl">
                  <el-input
                    v-model="form.bookApproval"
                    :readonly="!editable"
                    type="text"
                    size="mini"
                  />
                </div>
              </div>
              <div
                v-show="form.businessType === 'BOOK'"
                id="pack_info_item"
                class="pack_info_item pack_align"
              >
                <span class="item_title">
                  定价
                </span>
                <div class="pack_info_item_input fl">
                  <el-input
                    v-model="form.bookPrice"
                    :readonly="!editable"
                    type="number"
                    size="mini"
                  />
                </div>
              </div>
              <div
                v-show="form.businessType === 'BOOK'"
                id="pack_info_item"
                class="pack_info_item pack_align"
              >
                <span class="item_title">
                  书脊厚度
                </span>
                <div class="pack_info_item_input fl">
                  <el-input
                    v-model="form.bookSpine"
                    :readonly="!editable"
                    type="number"
                    size="mini"
                  />
                </div>
              </div>
              <div
                v-show="form.businessType === 'BOOK'"
                id="book"
                class="pack_info_item "
              >
                <span class="item_title">
                  版次
                </span>
                <div class="pack_info_item_input_area">
                  <el-input
                    v-model="form.bookEdition_1"
                    :readonly="!editable"
                    size="mini"
                    placeholder=""
                    type="number"
                    onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                    onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                    oninput="if(value.length>9)value=value.slice(0,4)"
                  ><span slot="suffix" style="line-height:19px;">年</span></el-input>
                  <el-input
                    v-model="form.bookEdition_2"
                    :readonly="!editable"
                    type="number"
                    size="mini"
                    placeholder=""
                    onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                    onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                    oninput="if(value.length>9)value=value.slice(0,2)"
                    @input="listenMonth($event, '版次')"
                  >
                    <span slot="suffix" style="line-height:19px;">月</span>
                  </el-input>
                  <el-input
                    v-model="form.bookEdition_3"
                    :readonly="!editable"
                    type="number"
                    size="mini"
                    placeholder=""
                    onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                    onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                    oninput="if(value.length>9)value=value.slice(0,2)"
                  >
                    <span slot="prefix" style="line-height:19px;">第</span>
                    <span slot="suffix" style="line-height:19px;">版</span>
                  </el-input>
                </div>
              </div>
              <div
                v-show="form.businessType === 'BOOK'"
                id="book"
                class="pack_info_item "
              >
                <span class="item_title">
                  印刷
                </span>
                <div class="pack_info_item_input_area">
                  <el-input
                    v-model="form.bookPrint_1"
                    :readonly="!editable"
                    type="number"
                    size="mini"
                    placeholder=""
                    onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                    onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                    oninput="if(value.length>9)value=value.slice(0,4)"
                  ><span slot="suffix" style="line-height:19px;">年</span></el-input>
                  <el-input
                    v-model="form.bookPrint_2"
                    :readonly="!editable"
                    type="number"
                    size="mini"
                    placeholder=""
                    onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                    onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                    oninput="if(value.length>9)value=value.slice(0,2)"
                    @input="listenMonth($event, '印刷')"
                  ><span slot="suffix" style="line-height:19px;">月</span></el-input>
                  <el-input
                    v-model="form.bookPrint_3"
                    :readonly="!editable"
                    type="number"
                    size="mini"
                    placeholder=""
                    onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                    onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                    oninput="if(value.length>9)value=value.slice(0,2)"
                  >
                    <span slot="prefix" style="line-height:19px;">第</span>
                    <span slot="suffix" style="line-height:19px;">次</span>
                  </el-input>
                </div>
              </div>
              <div id="pack_info_item" class="pack_info_item">
                <span class="item_title">
                  包装备注
                </span>
                <div class="pack_info_item_input_area ">
                  <el-input
                    v-model="form.packRemark"
                    :readonly="!editable"
                    size="mini"
                    :rows="3"
                    type="textarea"
                    resize="none"
                  />
                </div>
              </div>
              <div id="pack_info_item" class="pack_info_item">
                <span class="item_title">
                  备注信息
                </span>
                <div class="pack_info_item_input_area">
                  <el-input
                    v-model="form.workRemark"
                    :readonly="!editable"
                    size="mini"
                    :rows="3"
                    type="textarea"
                    resize="none"
                  />
                </div>
              </div>
            </div>
          </div>
          <div id="option_btn_box" class="option_btn_box ">
            <el-button class="option_btn">
              <el-checkbox
                v-model="autoCalc"
                :disabled="!editable"
                class="option_check"
              />自动计算</el-button>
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
                v-for="item in form.pricingPartDtoList"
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
                  width="auto"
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
                    >确定</el-button>
                  </div>
                  <el-button
                    slot="reference"
                    type="success"
                    class="tab_btn btn_add"
                  >+</el-button>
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
                ><i
                  class="el-icon-upload"
                /></el-button>
              </el-tooltip>
            </div>
          </div>
          <!-- 部件头部信息 -->
          <div id="part_info" class="part_info">
            <div class="part_info_item">
              <div class="part_info_item_label ">
                部件名称
              </div>
              <div class="part_info_item_input ">
                <el-input
                  v-model="currentTab.name"
                  :readonly="!editable"
                  class="el_compt"
                  size="mini"
                  @input="
                  (val) => {
                    changeValue(val, currentTab);
                  }
                "
                @focus="getInitValue($event, currentTab)"
                />
              </div>
            </div>
            <div class="part_info_item">
              <div class="part_info_item_label ">
                本次生产数
              </div>
              <div
                id="none_bg_bor_sel"
                class="part_info_item_input "
                style="width:100px"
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
                  @blur="posNumCalc"
                />
              </div>
            </div>
            <div class="part_info_item">
              <div class="part_info_item_label red_font">
                拼版策略
              </div>
              <div class="part_info_item_input ">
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
              <div class="part_info_item_label red_font">
                制版方式
              </div>
              <div class="part_info_item_input ">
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
              <div class="part_info_item_label ">
                部件尺寸
              </div>
              <div class="part_info_item_input flex">
                <el-input
                  v-model.number="currentTab.length"
                  :readonly="!editable"
                  placeholder="长"
                  class="el_compt"
                  size="mini"
                  oninput="value=value.replace(/[^\d]/g,'')"
                />
                ×
                <el-input
                  v-model.number="currentTab.width"
                  :readonly="!editable"
                  placeholder="宽"
                  class="el_compt"
                  size="mini"
                  oninput="value=value.replace(/[^\d]/g,'')"
                />
              </div>
            </div>
            <div
              v-if="form.businessType !== 'PACKING'"
              class="part_info_item"
              style="flex-shrink:0;width:90px;flex: unset;"
            >
              <div class="part_info_item_label ">
                部件开数
              </div>
              <div id="none_bg_bor_sel" class="part_info_item_input ">
                <el-input
                  v-model="currentTab.partOpen"
                  :readonly="!editable"
                  type="number"
                  oninput="if(value.length>9)value=value.slice(0,9)"
                  onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                  onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                  maxlength="9"
                  class="el_compt"
                  size="mini"
                  @focus="isCalc = true"
                  @blur="posNumCalc"
                />
              </div>
            </div>
            <div id="check_bind" class="part_info_item bind_check_box">
              <el-checkbox
                v-model="currentTab.bind"
                size="mini"
                :disabled="!editable"
              >组装</el-checkbox>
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
                  openProcessDialog(
                    currentTab.pricingPrepressDtoList,
                    'PREPRESS'
                  )
                "
              />
            </div>
            <div id="proc_table" class="process_table">
              <el-table
                id="none_bg_bor_sel"
                ref="processTable"
                size="mini"
                stripe
                :data="currentTab.pricingPrepressDtoList"
                style="width: 100%"
                height="90px"
                max-height="90px"
                @select="handleSelectionChange"
                @select-all="
                  handleSelectAll($event, currentTab.pricingPrepressDtoList)
                "
              >
                <el-table-column  v-if="this.checkboxShow" type="selection" width="35" />
                <template v-for="(item, index) in prepressColumn">
                  <el-table-column
                    v-if="item.display"
                    :key="index"
                    :prop="item.field"
                    :label="item.title"
                    label-class-name="test"
                    :width="
                      index === prepressColumn.length - 1 ? null : item.width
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
                        ref="setNumber"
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
                        onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                        onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                        size="mini"
                      />
                    </template>
                    <template v-if="item.field === 'comboNumber'" slot="header">
                      <span class="red_font">联拼数</span>
                    </template>
                  </el-table-column>
                </template>
              </el-table>
              <!-- <div class="archive_info">
                <div class="archive_info_item archive_name">
                  <span>档案名称</span>
                  <div id="none_bg_bor_sel" class="archive_info_item_input">
                    <el-input
                      v-model="currentTab.archiveName"
                      readonly
                      size="mini"
                      class="el_compt"
                      @click.native="openArchiveDialog"
                    />
                  </div>
                </div>
                <div class="archive_info_item archive_num">
                  <span>档案编号</span>
                  <div id="none_bg_bor_sel" class="archive_info_item_input">
                    <el-input
                      v-model="currentTab.archiveCode"
                      size="mini"
                      readonly
                    />
                  </div>
                </div>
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
              </div> -->
            </div>
          </div>
          <!-- 裁切框 -->
          <div  v-if=" form.businessType!=='PRESS'" class="cut_box process_box">
            <div class="left_option">
              <label> 裁切</label>
            </div>
            <div id="proc_table" class="process_table">
              <div class="column_title">
                <div class="title_item">
                  工艺名称
                </div>
                <div class="title_item long_type">
                  纸张类型
                </div>
                <div class="title_item">
                  正数
                </div>
                <div class="title_item">
                  总申放
                </div>
                <div class="title_item">
                  领料合计
                </div>
                <div class="title_item red_font">
                  开数
                </div>
                <div class="title_item long_type red_font">
                  小料尺寸
                </div>
                <div class="title_item num_type">
                  上机小料数
                </div>
                <div class="title_item middle_type">
                  标准工时
                </div>
                <!-- <div class="title_item small_type">
                  质检
                </div>
                <div class="title_item small_type">
                  外协
                </div> -->
              </div>
              <div class="column_content">
                <div id="cut_check" class="con_item normal_item ">
                  <el-checkbox
                    v-if="this.checkboxShow"
                    v-model="currentTab.cutProd"
                    size="mini"
                    :disabled="!editable"
                  />
                  切料
                </div>
                <div id="none_bg_sel" class="con_item long_type">
                  <el-select
                    v-model="currentTab.cutPaperType"
                    size="mini"
                    filterable
                    :disabled="!editable"
                    placeholder="请选择"
                    style="width:92%"
                    value-key="label"
                    popper-class="double_select_container w250"
                    @visible-change="paperSelectVisible"
                    @change="cutPaperChange"
                  >
                    <div class="select_header">
                      <span>纸张类型</span>
                      <span class="fr">克重</span>
                    </div>
                    <el-option
                      v-for="(item, index) in currentPartPapers"
                      :key="index"
                      :label="item.label"
                      :value="item"
                    >
                      <span class="fl">{{ item.materialType }}</span>
                      <span
                        class="fr"
                        style=" color: #8492a6; font-size: 12px"
                      >{{ item.weight + "g" }}</span>
                    </el-option>
                  </el-select>
                </div>
                <!-- 正数 -->
                <div id="none_bg_bor_sel" class="con_item normal_item ">
                  <el-input
                    v-model="currentTab.znumber"
                    size="mini"
                    :readonly="!editable"
                    type="number"
                    oninput="if(value.length>9)value=value.slice(0,9)"
                    onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                    onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                  />
                </div>
                <!-- 总申放 -->
                <div id="none_bg_bor_sel" class="con_item normal_item">
                  <el-input
                    v-model="currentTab.lostNumber"
                    :readonly="autoCalc || !editable"
                    size="mini"
                    type="number"
                    oninput="if(value.length>9)value=value.slice(0,9)"
                    onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                    onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                  />
                </div>
                <!-- 领料合计 -->
                <div id="none_bg_bor_sel" class="con_item normal_item">
                  <el-input
                    v-model="currentTab.materialNumber"
                    :readonly="!editable"
                    size="mini"
                    onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                    onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                    type="number"
                    oninput="if(value.length>9)value=value.slice(0,9)"
                  />
                </div>
                <!-- 开数 -->
                <div
                  id="none_bg_bor_sel"
                  class="con_item normal_item"
                  @dblclick="isShowKaishu = true"
                >
                  <el-input
                    v-model="currentTab.paperOpen"
                    :readonly="!editable"
                    onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                    onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                    type="number"
                    size="mini"
                    @focus="isCalc = true"
                  />
                </div>
                <!-- 小料尺寸 -->
                <div
                  id="none_bg_bor_sel"
                  class="con_item normal_item flex long_type"
                  style="text-align:center"
                >
                  <el-input
                    v-model="currentTab.materialLength"
                    :readonly="!editable"
                    size="mini"
                    onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                    onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                    oninput="if(value.length>9)value=value.slice(0,9)"
                    type="number"
                    placeholder="长"
                  />
                  ×
                  <el-input
                    v-model="currentTab.materialWidth"
                    :readonly="!editable"
                    size="mini"
                    onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                    onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                    oninput="if(value.length>9)value=value.slice(0,9)"
                    type="number"
                    placeholder="宽"
                  />
                </div>
                <!-- 上机小料数 -->
                <div id="none_bg_bor_sel" class="con_item num_type">
                  <el-input
                    v-model="currentTab.printNumber"
                    :readonly="!editable"
                    size="mini"
                    onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                    onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                    oninput="if(value.length>9)value=value.slice(0,9)"
                    type="number"
                  />
                </div>
                <!-- 标准工时 -->
                <div id="none_bg_bor_sel" class="con_item middle_type">
                  <el-input
                    v-model="currentTab.cutStdTime"
                    :readonly="!editable"
                    onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                    onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                    oninput="if(value.length>9)value=value.slice(0,9)"
                    type="number"
                    size="mini"
                  />
                </div>
                <!-- <div class="con_item small_type">
                  <el-checkbox
                    v-model="currentTab.cutQc"
                    size="mini"
                    :disabled="!editable"
                  />
                </div>
                <div class="con_item small_type">
                  <el-checkbox
                    v-model="currentTab.cutOut"
                    size="mini"
                    :disabled="!editable"
                  />
                </div> -->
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
                @click="
                  openProcessDialog(currentTab.pricingPrintDtoList, 'PRINT')
                "
              />
              <!-- <i class="el-icon-video-pause option trans" /> -->
            </div>
            <div id="proc_table" class="process_table">
              <el-table
                id="table"
                ref="printTable"
                size="mini"
                stripe
                :data="currentTab.pricingPrintDtoList"
                style="width: 100%"
                height="90px"
                max-height="90px"
                @select="handleSelectionChange"
                @select-all="
                  handleSelectAll($event, currentTab.pricingPrintDtoList)
                "
              >
                <el-table-column  v-if="this.checkboxShow" type="selection" width="35" />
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
                        v-else-if="item.field === 'machine'"
                        class="mach_box"
                      >
                        <el-tooltip
                          :disabled="!tooltipDisabled"
                          class="item"
                          effect="dark"
                          :content="
                            scope.row.lockMach ? '解锁印机排程' : '锁定印机排程'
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
                        @change="selectMachine($event, scope.row)"
                          v-model="scope.row.machineId"
                          :disabled="
                            (scope.row.lockMach ? scope.row.lockMach : false) ||
                              !editable||currentTab.editable===false||currentTab.pasteupType==='BOOK'
                          "
                          size="mini"
                          placeholder="请选择"
                          style="width:92%"
                          popper-class="double_select_container w250"
                          @visible-change="machineSelectVisible"
                        >
                          <div class="select_header">
                            <span>设备</span>
                            <span class="fr">产能空闲</span>
                          </div>
                          <el-option
                            v-for="(ele, idxs) in currentMachines"
                            :key="idxs"
                            :label="ele.name"
                            :value="ele.id"
                          >
                            <span class="fl">{{ ele.name }}</span>
                            <span
                              class="fr"
                              style=" color: #8492a6; font-size: 12px"
                            >{{ ele.workEndTime }}</span>
                          </el-option>
                        </el-select>
                      </div>
                      <!-- 联机工艺 -->
                      <div v-else-if="item.field === 'unionProcess'">
                        <el-select
                          v-model="scope.row.upObjs"
                          :disabled="currentTab.editable===false||!editable||currentTab.pasteupType==='BOOK'"
                          size="mini"
                          popper-class="double_select_container w250"
                          multiple
                          value-key="id"
                          placeholder="请选择"
                          @change="upChange($event, scope.row)"
                          @visible-change="upVisChange"
                        >
                          <el-option
                            v-for="ele in unionPrs"
                            :key="ele.id"
                            :label="ele.name"
                            :value="ele"
                          />
                        </el-select>
                      </div>
                      <!-- 正面印色 -->
                      <div v-else-if="item.field === 'frontC'" class="flex">
                        <!-- 印色 -->
                        <el-tooltip
                          class="item"
                          :disabled="
                            !scope.row.frontC || scope.row.frontC.length === 0||currentTab.pasteupType==='BOOK'
                          "
                          effect="dark"
                          :content="
                            scope.row.frontC ? scope.row.frontC.join(',') : ''
                          "
                          placement="top"
                        >
                          <el-select
                            v-model="scope.row.frontC"
                            :disabled="currentTab.editable===false||!editable"
                            size="mini"
                            multiple
                            popper-class="double_select_container w100"
                            placeholder="请选择"
                            @change="colorSelect($event, scope.row)"
                          >
                            <span
                              class="print_color_slt"
                              @click="frontCselectAll(scope.row)"
                            >全选</span>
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
                            !scope.row.frontSc || scope.row.frontSc.length === 0
                          "
                          effect="dark"
                          :content="
                            scope.row.frontSc ? scope.row.frontSc.join(',') : ''
                          "
                          placement="top"
                        >
                          <el-select
                            v-model="scope.row.frontSc"
                            :disabled="currentTab.editable===false"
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
                                style="margin:0 20px;width:82%"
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
                          item.field === 'backC' &&
                            currentTab.pasteupType === 'SINGLE'||currentTab.pasteupType==='BOOK'
                        "
                      />
                      <div
                        v-else-if="
                          item.field === 'backC' &&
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
                            :disabled="currentTab.editable===false||!editable"
                            size="mini"
                            multiple
                            popper-class="double_select_container w100"
                            placeholder="请选择"
                            @change="colorSelect($event, scope.row)"
                          >
                            <span
                              class="print_color_slt"
                              @click="backCselectAll(scope.row)"
                            >全选</span>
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
                            !scope.row.backSc || scope.row.backSc.length === 0
                          "
                          effect="dark"
                          :content="
                            scope.row.backSc ? scope.row.backSc.join(',') : ''
                          "
                          placement="top"
                        >
                          <el-select
                            v-model="scope.row.backSc"
                            :disabled="currentTab.editable===false"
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
                                style="margin:0 20px;width:82%"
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
                          style="width:70%"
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
                          style="width:70%"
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
                      <!-- 其他输入框 -->
                      <div v-else id="none_bg_bor_sel">
                        <el-input
                          v-model="scope.row[scope.column.property]"
                          :readonly="!editable || item.field === 'backC'"
                          size="mini"
                        />
                      </div>
                    </template>
                  </el-table-column>
                </template>
              </el-table>
            </div>
          </div>
          <!-- 印后框 -->
          <div v-if=" form.businessType!=='PRESS'" class="after_print_pricing_box process_box">
            <div class="left_option">
              <label>印后</label>
              <columnEditor
                :table-column="afterColumn"
                table-type="after"
                @refreshColumn="refreshColumn"
              />
              <i
                class="el-icon-edit-outline option"
                @click="
                  openProcessDialog(currentTab.pricingAfterDtoList, 'POSTPRINT')
                "
              />
            </div>
            <div id="proc_table" class="process_table">
              <el-table
                id="table"
                ref="afterTable"
                size="mini"
                stripe
                :data="currentTab.pricingAfterDtoList"
                style="width: 100%"
                height="164px"
                max-height="164px"
                @select="handleSelectionChange"
                @select-all="
                  handleSelectAll($event, currentTab.pricingAfterDtoList)
                "
              >
                <el-table-column  v-if="this.checkboxShow" type="selection" width="35" />
                <template v-for="(item, index) in afterColumn">
                  <el-table-column
                    v-if="item.display"
                    :key="index"
                    :prop="item.field"
                    :label="item.title"
                    :width="
                      index === afterColumn.length - 1 ? null : item.width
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

                      <!-- 损耗 -->
                      <div
                        v-else-if="item.field === 'loss'"
                        id="none_bg_bor_sel"
                      >
                        <el-input
                          v-model="scope.row.loss"
                          :readonly="!editable"
                          onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                          onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                          size="mini"
                          oninput="if(value.length>9)value=value.slice(0,9)"
                          type="number"
                          @focus="isCalc = true"
                          @blur="loseCalc"
                        />
                      </div>
                      <!-- 任务数 -->
                      <div
                        v-else-if="item.field === 'number'"
                        id="none_bg_bor_sel"
                      >
                        <el-input
                          v-model="scope.row.number"
                          :readonly="!editable"
                          onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                          onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                          size="mini"
                          oninput="if(value.length>9)value=value.slice(0,9)"
                          type="number"
                          @change="timeCalc(scope.row)"
                        />
                      </div>
                      <!-- 次数 -->
                      <div
                        v-else-if="item.field === 'time'"
                        id="none_bg_bor_sel"
                      >
                        <el-input
                          v-model="scope.row.time"
                          :readonly="!editable"
                          onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                          onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                          size="mini"
                          oninput="if(value.length>9)value=value.slice(0,9)"
                          type="number"
                        />
                      </div>
                      <!-- 模具 -->
                      <div v-else-if="item.field === 'isMould'">
                        <el-checkbox
                          v-model="scope.row.isMould"
                          :disabled="!editable"
                        />
                      </div>
                      <!-- 尺寸 -->
                      <div v-else-if="item.field === 'spec'" class="flex">
                        <el-input
                          v-model.number="scope.row.length"
                          :readonly="!editable"
                          placeholder="长"
                          class="el_compt"
                          size="mini"
                          oninput="value=value.replace(/[^\d]/g,'')"
                        />
                        ×
                        <el-input
                          v-model.number="scope.row.width"
                          :readonly="!editable"
                          placeholder="宽"
                          class="el_compt"
                          size="mini"
                          oninput="value=value.replace(/[^\d]/g,'')"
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
            </div>
          </div>
          <!-- 成型框 -->
          <div v-if=" form.businessType!=='PRESS'" class="forming_box process_box">
            <div class="left_option">
              <label>成型</label>
              <columnEditor
                :table-column="formaingColumn"
                table-type="formaing"
                @refreshColumn="refreshColumn"
              />
              <i
                class="el-icon-edit-outline option"
                @click="
                  openProcessDialog(form.pricingFormingDtoList, 'FORMING')
                "
              />
            </div>
            <div id="proc_table" class="process_table">
              <el-table
                id="table"
                ref="formingTable"
                size="mini"
                stripe
                :data="form.pricingFormingDtoList"
                style="width: 100%"
                height="75px"
                @select="handleSelectionChange"
                @select-all="
                  handleSelectAll($event, form.pricingFormingDtoList)
                "
              >
                <el-table-column  v-if="this.checkboxShow" type="selection" width="35" />
                <template v-for="(item, index) in formaingColumn">
                  <el-table-column
                    v-if="item.display"
                    :key="index"
                    :prop="item.field"
                    :label="item.title"
                    :width="
                      index === formaingColumn.length - 1 ? null : item.width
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

                      <!-- 损耗 -->
                      <div
                        v-else-if="item.field === 'loss'"
                        id="none_bg_bor_sel"
                      >
                        <el-input
                          v-model="scope.row.loss"
                          :readonly="!editable"
                          onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                          onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                          oninput="if(value.length>9)value=value.slice(0,9)"
                          type="number"
                          size="mini"
                          @focus="isCalc = true"
                          @blur="loseCalc"
                        />
                      </div>
                      <!-- 任务数 -->
                      <div
                        v-else-if="item.field === 'number'"
                        id="none_bg_bor_sel"
                      >
                        <el-input
                          v-model="scope.row.number"
                          :readonly="!editable"
                          onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                          onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                          oninput="if(value.length>9)value=value.slice(0,9)"
                          type="number"
                          size="mini"
                          @change="timeCalc(scope.row)"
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
            </div>
          </div>
          <!-- 用料框 -->
          <div class="materials_pricing_box process_box">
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
                :data="form.pricingMaterialDtoList"
                style="width: 100%"
                max-height="112px"
                height="112px"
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
                      index === materialsColumn.length - 1 ? null : item.width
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
                      <div v-else-if="item.field === 'pricingPartName'">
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
                            v-for="ele in form.pricingPartDtoList"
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
                          oninput="if(value.length>9)value=value.slice(0,9)"
                          type="number"
                          size="mini"
                        />
                      </div>
                      <!-- 管理系数 -->
                      <div
                        v-else-if="item.field === 'ManagementCoefficient'"
                        id="none_bg_bor_sel"
                      >
                        <el-input
                          v-model="scope.row.managementCoefficient"
                          :readonly="!editable"
                          onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                          onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                          oninput="if(value.length>9)value=value.slice(0,9)"
                          type="number"
                          size="mini"
                          @input="settlementAmountCalc(scope.row)"
                        />
                      </div>
                      <!-- 库存单价 -->
                      <div
                        v-else-if="item.field === 'stockPrice'"
                        id="none_bg_bor_sel"
                      >
                        <el-input
                          v-model="scope.row.stockPrice"
                          :readonly="!editable"
                          onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                          oninput="if(value.length>9)value=value.slice(0,9)"
                          type="number"
                          size="mini"
                          @input="settlementAmountCalc(scope.row)"
                        />
                      </div>
                      <!-- 普通输入框 -->
                      <div v-else id="none_bg_bor_sel">
                        <el-input
                          v-model="scope.row[scope.column.property]"
                          :readonly="
                            item.field === 'size' ||
                              !editable ||
                              item.field === 'settlementPrice'
                          "
                          size="mini"
                        />
                      </div>
                    </template>
                  </el-table-column>
                </template>
              </el-table>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
    <template v-if="showCuser">
      <customerSelecter ref="cuser" :showCuser.sync="showCuser"/>
    </template>
    <materialSelect
      ref="matser"
      :mat-type="workMaterial"
      :material-type-id="materialTypeId"
    />
    <processSelector ref="prcstr" :mach-process-list="currentTableData" />
    <uploadForm ref="fileform" :work-sheet="workSheet" />
    <reorder ref="reorder" :new-form="form" />
    <subDialog ref="subDialog" />
    <sopDialog ref="sopDialog" />
    <el-dialog
      class="opensize-dialog"
      title="开法选择"
      append-to-body
      :visible.sync="isShowKaishu"
      width="50%"
    >
      <openSize @receiveSize="receiveSize" />
    </el-dialog>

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
        @reception="reception"
        :workType="'pricing'"
      />
    </el-dialog>

    <nForm ref="nForm" :can-save="canSave" />
  </div>
</template>

<script>
import FormSheet from './methods/form'
export default FormSheet
</script>
<style lang="scss" scoped>
@import "./style/form/scoped.scss";
</style>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-input-number .el-input__inner {
  text-align: left;
}
</style>

<style rel="stylesheet/scss" lang="scss">
@import "./style/form/cover.scss";
</style>
