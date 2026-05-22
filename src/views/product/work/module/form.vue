<template>
  <div class="sheet_form">
    <div id="product_work_sheet" v-loading="receiptLoading">
      <div class="el-dialog">
        <!-- 头部  -->
        <div class="sheet_header">
          <div class="options"></div>

          <div
            class="fixed_header"
            :style="{
              width: `calc(100% - ${sidebar.opened ? '255px' : '104px'})`,
            }"
          >
            <div class="options">
              <div class="sheet_num inlineBlock">
                {{ form.code }}
              </div>

              <el-button
                v-if="
                  !(
                    !isOpenBtn.save ||
                    (form.state !== 'SAVED' &&
                      form.state !== '' &&
                      form.state !== null) ||
                    ORDER_OCCUPY
                  )
                "
                class="opt1"
                :disabled="
                  !isOpenBtn.save ||
                  (form.state !== 'SAVED' &&
                    form.state !== '' &&
                    form.state !== null) ||
                  ORDER_OCCUPY
                "
                size="mini"
                @click="editSheet"
              >
                <i :class="saveable ? '' : 'el-icon-edit'" />
                编辑
              </el-button>
              <el-button
                v-if="!isOpenBtn.save"
                class="opt1"
                size="mini"
                @click="calcForm"
              >
                计算
              </el-button>
              <el-button
                class="opt1"
                :loading="saveable"
                size="mini"
                @click="saveSheet"
                :disabled="isOpenBtn.save"
                v-if="!isOpenBtn.save"
              >
                <i :class="saveable ? '' : 'el-icon-folder-opened'" />
                保存
              </el-button>

              <!-- 审核 -->
              <el-button
                size="mini"
                v-permission="['admin', 'work:review']"
                class="opt1"
                :disabled="
                  (form.parts && form.parts.length <= 0) ||
                  isOpenBtn.review ||
                  ORDER_OCCUPY
                "
                v-if="
                  !(
                    (form.parts && form.parts.length <= 0) ||
                    isOpenBtn.review ||
                    ORDER_OCCUPY
                  )
                "
                @click="reviewSheet"
              >
                <i class="el-icon-search" />
                {{ reviewCheck }}
              </el-button>

              <el-button
                size="mini"
                v-permission="['admin', 'work:append']"
                class="opt1"
                :disabled="
                  form.state === '' ||
                  form.state === null ||
                  form.state === 'SAVED' ||
                  form.state === 'REVIEWED' ||
                  form.state === 'DELETED' ||
                  ORDER_OCCUPY
                "
                v-if="
                  !(
                    form.state === '' ||
                    form.state === null ||
                    form.state === 'SAVED' ||
                    form.state === 'REVIEWED' ||
                    form.state === 'DELETED' ||
                    ORDER_OCCUPY
                  )
                "
                @click="replaceOrder"
              >
                <i class="el-icon-document-add" />
                补单
              </el-button>

              <el-button
                size="mini"
                v-permission="['admin', 'work:modify']"
                class="opt1"
                :disabled="
                  form.state === '' ||
                  form.state === null ||
                  form.state === 'SAVED' ||
                  form.state === 'REVIEWED' ||
                  form.state === 'FINISHED' ||
                  form.state === 'DELETED' ||
                  ORDER_OCCUPY
                "
                v-if="
                  !(
                    form.state === '' ||
                    form.state === null ||
                    form.state === 'SAVED' ||
                    form.state === 'REVIEWED' ||
                    form.state === 'FINISHED' ||
                    form.state === 'DELETED' ||
                    ORDER_OCCUPY
                  )
                "
                @click="modifyOrder"
              >
                <i class="el-icon-document-add" />
                修改
              </el-button>

              <el-popover
                v-model="codeTypeSelectVisible"
                placement="bottom"
                width="auto"
                popper-class="popperWidth"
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
                  class="opt1"
                  size="mini"
                  :disabled="
                    form.state === '' || form.state === null || ORDER_OCCUPY
                  "
                  v-if="
                    !(form.state === '' || form.state === null || ORDER_OCCUPY)
                  "
                >
                  <i class="el-icon-printer" />
                  打印
                </el-button>
              </el-popover>
              <!-- 上查 -->
              <el-popover
                ref="showUpSearch"
                v-model="showUpPopover"
                placement="bottom"
               
                trigger="click"
                @show="showUpList"
              >
                <el-cascader-panel
                  ref="upCascaderRef"
                  :options="upOrderList"
                  @expand-change="handleUpExpandChange"
                  @change="clickUpOrder"
                ></el-cascader-panel>
                <el-button
                  class="opt1"
                  slot="reference"
                  size="mini"
                >上查</el-button>
              </el-popover>
              <!-- 下查 -->
              <el-popover
                v-if="
                  form.state == 'SUBMITTED' ||
                  form.state == 'FINISHED' ||
                  form.state == 'OVER' ||
                  form.state == 'OUT'
                "
                ref="showDownSearch"
                v-model="showDownPopover"
                placement="bottom"
                trigger="click"
                @show="showDownList"
              >
                <el-cascader-panel
                  ref="downCascaderRef"
                  :options="downOrderList"
                  @expand-change="handleDownExpandChange"
                  @change="clickDownOrder"
                ></el-cascader-panel>
                <el-button
                  class="opt1"
                  slot="reference"
                  size="mini"
                >下查</el-button>
              </el-popover>

              <el-button
                class="opt1"
                :disabled="
                  (form.state !== 'SAVED' &&
                    form.state !== '' &&
                    form.state !== null) ||
                  ORDER_OCCUPY
                "
                v-if="
                  !(
                    (form.state !== 'SAVED' &&
                      form.state !== '' &&
                      form.state !== null) ||
                    ORDER_OCCUPY
                  )
                "
                size="mini"
                @click="openReorder"
              >
                <i class="el-icon-document-copy" />
                翻单
              </el-button>

              <el-button
                class="opt1"
                size="mini"
                :disabled="
                  form.state === '' ||
                  form.state === null ||
                  form.businessType !== 'BOOK' ||
                  form.state === 'SUBMITTED' ||
                  form.state === 'REVIEWED' ||
                  form.state === 'FINISHED' ||
                  form.state === 'DELETED' ||
                  ORDER_OCCUPY ||
                  !form.id
                "
                v-if="
                  !(
                    form.state === '' ||
                    form.state === null ||
                    form.businessType !== 'BOOK' ||
                    form.state === 'SUBMITTED' ||
                    form.state === 'REVIEWED' ||
                    form.state === 'FINISHED' ||
                    form.state === 'DELETED' ||
                    ORDER_OCCUPY ||
                    !form.id
                  )
                "
                @click="subEdition"
              >
                <i class="el-icon-menu" />
                分版
              </el-button>

              <el-button
                class="opt1"
                size="mini"
                @click="workExplain"
                v-if="
                  !(
                    form.state === '' ||
                    form.state === null ||
                    form.businessType !== 'BOOK' ||
                    form.state === 'SUBMITTED' ||
                    form.state === 'REVIEWED' ||
                    form.state === 'FINISHED' ||
                    form.state === 'DELETED' ||
                    ORDER_OCCUPY
                  )
                "
                :disabled="
                  form.state === '' ||
                  form.state === null ||
                  form.businessType !== 'BOOK' ||
                  form.state === 'SUBMITTED' ||
                  form.state === 'REVIEWED' ||
                  form.state === 'FINISHED' ||
                  form.state === 'DELETED' ||
                  ORDER_OCCUPY
                "
              >
                工单说明
              </el-button>

              <el-button class="opt1" size="mini" @click="handleClose">
                关闭
              </el-button>

              <el-button class="opt1" size="mini" @click="columnConfig">
                编辑列
              </el-button>

              <!-- 测试按钮 -->
              <!-- <i class="el-icon-view ml-10 icon_btn" @click="testBtn" /> -->
              <!--确认变更-->
              <el-button
                v-if="
                  showChangeWorkMaterial ||
                  showChangeProcess ||
                  showChangeRemark
                "
                class="opt1"
                size="mini"
                @click="ChangeWorkMaterial"
                :loading="changeWorkMaterialLoading"
                >确认变更</el-button
              >

              <div style="position: absolute; right: 10px; top: 8px">
                <div
                  class="sheet_info_label fl"
                  style="font-size: 12px; margin-right: 20px"
                >
                  工单状态：{{ returnFormState(form.state) }}
                </div>

                <div class="sheet_info_label fl" style="font-size: 12px">
                  订单开单人
                </div>
                <div
                  class="order_man_input fl pl-10"
                  style="font-size: 12px; margin-right: 20px"
                >
                  {{ form.writeManName }}
                </div>
                <div class="sheet_info_label fl" style="font-size: 12px">
                  开单时间
                </div>
                <div class="order_time_input fl pl-10" style="font-size: 12px">
                  {{ form.writeTime }}
                </div>
              </div>
            </div>
          </div>

          <div class="sheet_info">
            <div class="sheet_info_label fl">订单号</div>
            <div id="none_bg_bor_sel" class="order_num_input fl pl-10">
              <el-input v-model="form.orderCode" size="mini" />
            </div>
            <div id="kh" class="sheet_info_label fl">客户名称</div>
            <div
              class="cus_name_selector fl pl-10"
              :class="isShowNotValidate.customerName ? 'required_fields' : ''"
              @click="openCusSelecter"
            >
              {{ form.customerName }}
            </div>
            <div id="none_bg_bor_sel" class="sheet_info_label fl">业务员</div>
            <div id="none_bg_bor_sel" class="bus_man_input fl pl-10">
              <el-select
                clearable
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
                clearable
              >
                <el-option
                  v-for="item in flowManList"
                  :key="item.id"
                  :label="item.username"
                  :value="item.username"
                />
              </el-select>
            </div>
            <div class="sheet_info_label fl">成品档案名称</div>
            <div class="order_man_input fl pl-10" @click="openArchive">
              {{ form.archiveName }}
            </div>
            <div class="sheet_info_label fl">成品档案编号</div>
            <div class="order_time_input fl pl-10">
              <el-input
                v-model="form.archiveCode"
                size="mini"
                class="archive_Code"
                style="border: none"
              />
            </div>
          </div>
        </div>
        <div v-loading="loading" class="flex" style="align-items: flex-start">
          <!-- 左侧产品信息 -->
          <div class="left_sider">
            <div class="product_info">
              <div id="base_item" class="product_info_base">
                <div v-if="!isOpenBtn.save" class="tabs_option">
                  <!-- 按钮新增 -->
                  <el-tooltip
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

                  <!-- 删除按钮 -->
                  <el-tooltip
                    class="item"
                    effect="dark"
                    content="删除部件"
                    placement="top"
                  >
                    <el-button
                      type="primary"
                      class="tab_btn btn_del"
                      @click="removeTab(activeTabVal)"
                      ><i class="el-icon-delete-solid" />
                    </el-button>
                  </el-tooltip>

                  <!-- 按钮复制 -->
                  <el-tooltip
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

                  <!-- 损耗计算 -->
                  <!-- <el-tooltip
                    class="item"
                    effect="dark"
                    content="损耗计算"
                    placement="top"
                  >
                    <el-button
                      type="primary"
                      class="tab_btn btn_loss"
                      @click="lossCalc"
                      ><i class="el-icon-data-analysis" />
                    </el-button>
                  </el-tooltip> -->

                  <!-- sop -->
                  <el-tooltip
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
                    v-show="atPresenRoute"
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

                  <!-- 添加部件全部工艺 -->
                  <el-tooltip
                    class="item"
                    effect="dark"
                    content="添加工艺"
                    placement="top"
                  >
                    <el-button
                      type="success"
                      class="tab_btn btn_sop"
                      @click="addPartsProcess('ALL')"
                      >+</el-button
                    >
                  </el-tooltip>
                </div>

                <div class="product_parts">
                  <p class="product_parts_title">选择部件</p>
                  <el-tree
                    @node-click="nodeClick"
                    style="background: center; color: rgb(62, 62, 62)"
                    :data="form.parts"
                    default-expand-all
                    highlight-current
                    ref="tree"
                    :props="{
                      children: 'children',
                      label: 'name',
                    }"
                  >
                  </el-tree>
                </div>

                <div class="product_info_title">产品信息</div>
                <div class="base_item">
                  <span class="require_info">成品类型</span>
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
                      clearable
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
                  <span class="require_info">成品名称</span>
                  <div class="base_item_input">
                    <el-tooltip :content="form.prodName" placement="top">
                      <el-input
                        v-model="form.prodName"
                        readonly
                        size="mini"
                        class="el_compt"
                      />
                    </el-tooltip>
                    <i
                      style="
                        color: #666;
                        cursor: pointer;
                        line-height: 22px;
                        padding-left: 5px;
                      "
                      class="el-icon-edit"
                      @click="openMatDialog"
                    />

                    <i
                      class="el-icon-search"
                      style="
                        cursor: pointer;
                        line-height: 22px;
                        padding-left: 5px;
                      "
                      @click="queryProduct"
                    />
                    <!-- <span style="cursor:pointer;" @click="queryProduct">查</span> -->
                  </div>
                </div>
                <div class="base_item">
                  <span>成品尺寸</span>
                  <div id="size" class="base_item_input">
                    <el-input
                      v-model="form.prodSpec"
                      :readonly="true"
                      size="mini"
                      class="el_compt"
                    />
                    <!-- <el-input v-model="form.prodLength" :readonly="true"
                    oninput="if(value.length>9)value=value.slice(0,9)" type="number" size="mini" placeholder="长" />
                  ×
                  <el-input v-model="form.prodWidth" :readonly="true" oninput="if(value.length>9)value=value.slice(0,9)"
                    type="number" size="mini" placeholder="宽" />
                  <span v-if="
                    form.businessType === 'PACKING' ||
                    form.businessType === 'PILLBOX'
                  ">×</span>
                  <el-input v-if="
                    form.businessType === 'PACKING' ||
                    form.businessType === 'PILLBOX'
                  " v-model="form.prodHeight" :readonly="true" oninput="if(value.length>9)value=value.slice(0,9)"
                    type="number" size="mini" placeholder="高" /> -->
                  </div>
                </div>

                <div class="base_item">
                  <span>成品尺寸2</span>
                  <div id="size" class="base_item_input">
                    <el-input
                      v-model="form.secondProdSpec"
                      :readonly="!editable"
                      size="mini"
                      class="el_compt"
                      type="text"
                    />
                  </div>
                </div>

                <div
                  v-show="
                    form.businessType === 'BOOK' ||
                    form.businessType === 'BUSINESS'
                  "
                  class="base_item"
                >
                  <span>展开尺寸</span>
                  <div class="base_item_input">
                    <el-input
                      v-model="form.unfoldSize"
                      :readonly="!editable"
                      size="mini"
                      class="el_compt"
                      type="text"
                    />
                    <!--  onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                    onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                    oninput="if(value.length>9)value=value.slice(0,9)"
                     -->
                  </div>
                </div>

                <div
                  v-show="
                    form.businessType === 'BOOK' ||
                    form.businessType === 'BUSINESS' ||
                    form.businessType === 'NOTE'
                  "
                  class="base_item"
                >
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
                  <span>备货数</span>
                  <div class="base_item_input">
                    <el-input
                      v-model="form.perNumber"
                      :readonly="!editable"
                      size="mini"
                      class="el_compt"
                    />
                  </div>
                </div>
                <div class="base_item">
                  <span>赠货数</span>
                  <div class="base_item_input">
                    <el-input
                      v-model="form.giveawayNumber"
                      :readonly="!editable"
                      onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                      onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                      oninput="if(value.length>9)value=value.slice(0,9)"
                      type="number"
                      size="mini"
                      class="el_compt"
                    />
                  </div>
                </div>
                <div class="base_item">
                  <span
                    class="require_info"
                    :style="{ color: unsame ? ' red' : '' }"
                    >生产数量</span
                  >
                  <div
                    class="base_item_input"
                    :class="
                      isShowNotValidate.prodNumber ? 'required_fields' : ''
                    "
                  >
                    <el-input
                      v-model="form.prodNumber"
                      :readonly="!editable"
                      onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                      onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                      oninput="if(value.length>9)value=value.slice(0,9)"
                      type="number"
                      size="mini"
                    />
                  </div>
                </div>
                <div v-show="form.businessType === 'LABEL'" class="base_item">
                  <span>库存数量</span>
                  <div class="base_item_input">
                    <el-input
                      v-model="form.stockNumber"
                      :readonly="true"
                      onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                      onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                      oninput="if(value.length>9)value=value.slice(0,9)"
                      type="number"
                      size="mini"
                      class="el_compt"
                    />
                  </div>
                </div>
                <div
                  v-show="
                    form.businessType === 'BOOK' ||
                    form.businessType === 'BUSINESS' ||
                    form.businessType === 'NOTE'
                  "
                  class="base_item"
                >
                  <span>总页数</span>
                  <div class="base_item_input ml-22">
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

                <!-- 凹印 -->
                <div v-show="form.businessType === 'GRAVURE'" class="base_item">
                  <span>纸芯类型</span>
                  <div class="base_item_input">
                    <el-select
                      v-model="form.paperCoreTypeId"
                      :disabled="!editable"
                      class="el_compt"
                      size="mini"
                      value-key="id"
                      placeholder=""
                      @visible-change="queryPaperType"
                      @change="paperModleChange"
                      clearable
                    >
                      <el-option
                        v-for="item in paperType"
                        :key="item.id"
                        :label="item.name"
                        :value="item.id"
                      />
                    </el-select>
                  </div>
                </div>

                <div v-show="form.businessType === 'GRAVURE'" class="base_item">
                  <span>纸芯尺寸</span>
                  <div id="el_date" class="base_item_input delivery_time fl">
                    <el-input
                      v-model="form.paperCoreSpec"
                      :disabled="!editable"
                      size="mini"
                      type="string"
                    />
                  </div>
                </div>
                <div v-show="form.businessType === 'GRAVURE'" class="base_item">
                  <span>订单箱数</span>
                  <div id="el_date" class="base_item_input delivery_time fl">
                    <el-input
                      v-model="form.orderBoxNumber"
                      :disabled="!editable"
                      size="mini"
                      type="string"
                    />
                  </div>
                </div>

                <div class="base_item">
                  <span class="require_info">交货时间</span>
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
                <div v-if="form.businessType === 'PILLBOX'" class="base_item">
                  <span>药检码开始</span>
                  <div id="el_date" class="base_item_input delivery_time fl">
                    <el-input
                      v-model="form.drugTestBegin"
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
                <div v-if="form.businessType === 'PILLBOX'" class="base_item">
                  <span>药检码结束</span>
                  <div id="el_date" class="base_item_input delivery_time fl">
                    <el-input
                      v-model="form.drugTestEnd"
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
                <div v-if="form.businessType === 'LABEL'" class="base_item">
                  <span>复卷方向</span>
                  <div class="base_item_input">
                    <el-select
                      v-model="form.rewindingDirectionId"
                      :disabled="!editable"
                      size="mini"
                      placeholder=""
                      clearable
                    >
                      <el-option
                        v-for="item in rewindingDirection"
                        :key="item.id"
                        :label="item.name"
                        :value="item.id"
                      />
                    </el-select>
                  </div>
                </div>
                <div v-if="form.businessType === 'LABEL'" class="base_item">
                  <span>排/卷</span>
                  <div class="base_item_input" style="margin-left: 27px">
                    <el-input
                      v-model="form.rowOrRoll"
                      :readonly="!editable"
                      size="mini"
                      class="el_compt"
                    />
                  </div>
                </div>
                <div v-if="form.businessType === 'LABEL'" class="base_item">
                  <span>包装规格</span>
                  <div class="base_item_input">
                    <el-input
                      v-model="form.packSpecification"
                      :readonly="!editable"
                      size="mini"
                      class="el_compt"
                    />
                  </div>
                </div>
                <div
                  v-if="
                    form.businessType === 'LABEL' ||
                    form.businessType == 'BUSINESS' ||
                    form.businessType == 'PACKING' ||
                    form.businessType == 'WATERMARK'
                  "
                  class="base_item"
                >
                  <span>资料袋号</span>
                  <div class="base_item_input">
                    <el-input
                      v-model="form.workBagCodes"
                      readonly
                      size="mini"
                      class="el_compt"
                    >
                      <i
                        slot="suffix"
                        style="color: #666"
                        class="el-icon-edit el-input__icon"
                        @click="addArchiveDialog(1, 0)"
                      />
                    </el-input>

                    <i
                      class="el-icon-search"
                      style="
                        cursor: pointer;
                        line-height: 22px;
                        padding-left: 5px;
                      "
                      @click="openArchiveDialog({ type: 0 }, 1)"
                    />

                    <i
                      class="el-icon-close"
                      style="
                        cursor: pointer;
                        line-height: 22px;
                        padding-left: 5px;
                      "
                      @click="clearworkBagCoades"
                    />
                  </div>

                  <!-- <div class="base_item_input">
                  <el-input
                    v-model="form.workBag"
                    :readonly="!editable"
                    size="mini"
                    class="el_compt"
                  />
                </div> -->
                </div>
                <div class="base_item">
                  <span>客户货号</span>
                  <div class="base_item_input">
                    <el-input
                      v-model="form.cusBatchNo"
                      :readonly="!editable"
                      size="mini"
                      class="el_compt"
                    />
                  </div>
                </div>

                <div class="base_item">
                  <span>客户料号</span>
                  <div class="base_item_input">
                    <el-input
                      v-model="form.customerMaterialCode"
                      :readonly="!editable"
                      size="mini"
                      class="el_compt"
                    />
                  </div>
                </div>

                <div class="base_item">
                  <span>客户订单号</span>
                  <div class="base_item_input">
                    <el-input
                      v-model="form.cusOrderCode"
                      :readonly="!editable"
                      size="mini"
                      class="el_compt"
                    />
                  </div>
                </div>

                <div v-if="form.businessType === 'NOTE'" class="base_item">
                  <span>联数</span>
                  <div class="base_item_input" style="margin-left: 27px">
                    <el-input
                      v-model="form.connectionNumber"
                      :readonly="!editable"
                      size="mini"
                      class="el_compt"
                    />
                  </div>
                </div>
                <div v-if="form.businessType === 'NOTE'" class="base_item">
                  <span>每本几份</span>
                  <div class="base_item_input">
                    <el-input
                      v-model="form.copiesOfEach"
                      :readonly="!editable"
                      size="mini"
                      class="el_compt"
                    />
                  </div>
                </div>
                <div v-if="form.businessType === 'NOTE'" class="base_item">
                  <span>批号</span>
                  <div class="base_item_input" style="margin-left: 27px">
                    <el-input
                      v-model="form.noteBatchNo"
                      :readonly="!editable"
                      size="mini"
                      class="el_compt"
                    />
                  </div>
                </div>
                <div v-if="form.businessType === 'NOTE'" class="base_item">
                  <span>号码段</span>
                  <div class="base_item_input" style="margin-left: 27px">
                    <el-input
                      v-model="form.numberSegmentBegin"
                      :readonly="!editable"
                      size="mini"
                      class="el_compt"
                      placeholder="开始"
                    />
                    <el-input
                      v-model="form.numberSegmentEnd"
                      :readonly="!editable"
                      size="mini"
                      placeholder="结束"
                      class="el_compt"
                    />
                  </div>
                </div>
              </div>

              <div class="pack_info">
                <div
                  class="base_item"
                  id="base_item"
                  style="padding-right: 2px"
                >
                  <span class="item_title" style="margin-left: 4px"
                    >印刷标准</span
                  >
                  <div class="base_item_input">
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
                </div>

                <div
                  class="base_item"
                  id="base_item"
                  style="padding-right: 2px"
                >
                  <span class="item_title" style="margin-left: 4px"
                    >来稿方式</span
                  >
                  <div class="base_item_input">
                    <el-select
                      v-model="form.manuscriptId"
                      :disabled="!editable"
                      clearable
                      size="mini"
                      placeholder=""
                      @visible-change="queryManuScript"
                    >
                      <el-option
                        v-for="item in manuscript"
                        :key="item.id"
                        :label="item.name"
                        :value="item.id"
                      />
                    </el-select>
                  </div>
                </div>

                <div
                  class="base_item"
                  id="base_item"
                  style="padding-right: 2px"
                >
                  <span class="item_title" style="margin-left: 4px"
                    >打样方式</span
                  >
                  <div class="base_item_input">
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

                <div
                  class="base_item"
                  id="base_item"
                  style="padding-right: 2px"
                >
                  <span class="item_title" style="margin-left: 4px"
                    >工单类型</span
                  >
                  <div class="base_item_input">
                    <el-select
                      v-model="form.workTypeId"
                      :disabled="!editable"
                      clearable
                      size="mini"
                      placeholder=""
                      @visible-change="queryWorkType"
                    >
                      <el-option
                        v-for="item in workType"
                        :key="item.id"
                        :label="item.name"
                        :value="item.id"
                      />
                    </el-select>
                  </div>
                </div>

                <div
                  class="base_item"
                  id="base_item"
                  style="padding-right: 2px"
                >
                  <span class="item_title" style="margin-left: 4px"
                    >档案类型</span
                  >
                  <div class="base_item_input">
                    <el-select
                      v-model="form.archiveType"
                      :disabled="!editable"
                      clearable
                      size="mini"
                      placeholder=""
                    >
                      <el-option
                        v-for="item in archiveType"
                        :key="item.id"
                        :label="item.name"
                        :value="item.id"
                      />
                    </el-select>
                  </div>
                </div>

                <div
                  class="base_item"
                  id="base_item"
                  style="padding-right: 2px"
                >
                  <span class="item_title" style="margin-left: 4px"
                    >成品质检</span
                  >
                  <div class="base_item_input">
                    <el-select
                      v-model="form.productQc"
                      :disabled="!editable"
                      clearable
                      size="mini"
                      placeholder=""
                    >
                      <el-option
                        v-for="item in [
                          { value: true, name: '是' },
                          { value: false, name: '否' },
                        ]"
                        :key="item.value"
                        :label="item.name"
                        :value="item.value"
                      />
                    </el-select>
                  </div>
                </div>
              </div>

              <div class="pack_info">
                <div
                  v-show="form.businessType === 'BOOK'"
                  class="base_item"
                  id="base_item"
                  style="padding-right: 2px"
                >
                  <span class="item_title" style="margin-left: 4px"
                    >质量级别</span
                  >
                  <div class="base_item_input">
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

                <!-- <div
                  v-show="form.businessType === 'BOOK'"
                  id="pack_info_item"
                  class="pack_info_item pack_align"
                >
                  <span class="item_title"> 质量级别 </span>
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
                </div> -->

                <div
                  v-if="form.businessType === 'NOTE'"
                  id="pack_info_item"
                  class="pack_info_item pack_align"
                >
                  <span class="item_title"> 本/捆 </span>
                  <div class="pack_info_item_input fl">
                    <el-input
                      v-model="form.copiesEachBundle"
                      :readonly="!editable"
                      size="mini"
                    />
                  </div>
                </div>

                <div
                  v-if="form.businessType === 'NOTE'"
                  id="pack_info_item"
                  class="pack_info_item pack_align"
                >
                  <span class="item_title"> 本/箱 </span>
                  <div class="pack_info_item_input fl">
                    <el-input
                      v-model="form.copiesEachBox"
                      :readonly="!editable"
                      size="mini"
                    />
                  </div>
                </div>
                <div
                  v-show="form.businessType === 'BOOK'"
                  id="pack_info_item"
                  class="pack_info_item pack_align"
                >
                  <span class="item_title"> 书号 </span>
                  <div class="pack_info_item_input fl">
                    <el-input
                      v-model="form.bookNumber"
                      :readonly="!editable"
                      size="mini"
                    />
                  </div>
                </div>
                <div
                  v-show="form.businessType === 'BOOK'"
                  id="pack_info_item"
                  class="pack_info_item pack_align"
                >
                  <span class="item_title"> 审批号 </span>
                  <div class="pack_info_item_input fl">
                    <el-input
                      v-model="form.bookApproval"
                      :readonly="!editable"
                      size="mini"
                    />
                  </div>
                </div>
                <div
                  v-show="form.businessType === 'BOOK'"
                  id="pack_info_item"
                  class="pack_info_item pack_align"
                >
                  <span class="item_title"> 定价 </span>
                  <div class="pack_info_item_input fl">
                    <el-input
                      v-model="form.bookPrice"
                      :readonly="!editable"
                      oninput="value = (value.match(/^[0-9]+(\.[0-9]{0,3})?/g) ?? [''])[0]"
                      size="mini"
                    />
                  </div>
                </div>

                <div
                  v-show="
                    form.businessType === 'BOOK' ||
                    form.businessType === 'BUSINESS'
                  "
                  id="pack_info_item"
                  class="pack_info_item pack_align"
                >
                  <span class="item_title"> 书脊厚度 </span>
                  <div class="pack_info_item_input fl">
                    <el-input
                      v-model="form.bookSpine"
                      :readonly="!editable"
                      oninput="value = (value.match(/^[0-9]+(\.[0-9]{0,3})?/g) ?? [''])[0]"
                      size="mini"
                    />
                  </div>
                </div>

                <div
                  v-show="
                    form.businessType === 'BOOK' ||
                    form.businessType === 'BUSINESS'
                  "
                  id="pack_info_item"
                  class="pack_info_item pack_align"
                >
                  <span class="item_title"> 勒口 </span>
                  <div class="pack_info_item_input fl">
                    <el-input
                      v-model="form.flap"
                      :readonly="!editable"
                      oninput="value = (value.match(/^[0-9]+(\.[0-9]{0,3})?/g) ?? [''])[0]"
                      size="mini"
                    />
                  </div>
                </div>
                <div
                  v-show="form.businessType === 'BOOK'"
                  id="book"
                  class="pack_info_item"
                >
                  <span class="item_title"> 版次 </span>
                  <div id="nor_slot_input" class="pack_info_item_input_area">
                    <el-input
                      v-model="form.bookEdition_1"
                      :readonly="!editable"
                      size="mini"
                      placeholder=""
                      onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                      onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                      oninput="if(value.length>4)value=value.slice(0,4)"
                      type="number"
                    >
                      <span slot="suffix">年</span>
                    </el-input>
                    <el-input
                      v-model="form.bookEdition_2"
                      :readonly="!editable"
                      onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                      onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                      oninput="if(value.length>2){value=value.slice(0,2)}"
                      type="number"
                      size="mini"
                      placeholder=""
                    >
                      <span slot="suffix">月</span>
                    </el-input>

                    <el-input
                      v-model="form.bookEdition_3"
                      :readonly="!editable"
                      onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                      onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                      oninput="if(value.length>2)value=value.slice(0,2)"
                      type="number"
                      size="mini"
                      placeholder=""
                    >
                      <span slot="prefix">第</span>
                      <span slot="suffix">版</span>
                    </el-input>
                  </div>
                </div>
                <div
                  v-show="form.businessType === 'BOOK'"
                  id="book"
                  class="pack_info_item"
                >
                  <span class="item_title"> 印刷 </span>
                  <div id="nor_slot_input" class="pack_info_item_input_area">
                    <el-input
                      v-model="form.bookPrint_1"
                      :readonly="!editable"
                      type="number"
                      onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                      onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                      oninput="if(value.length>4)value=value.slice(0,4)"
                      size="mini"
                      placeholder=""
                    >
                      <span slot="suffix">年</span>
                    </el-input>
                    <el-input
                      v-model="form.bookPrint_2"
                      :readonly="!editable"
                      type="number"
                      onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                      onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                      oninput="if(value.length>2){value=value.slice(0,2)}"
                      size="mini"
                      placeholder=""
                    >
                      <span slot="suffix">月</span>
                    </el-input>
                    <el-input
                      v-model="form.bookPrint_3"
                      :readonly="!editable"
                      type="number"
                      onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                      onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                      oninput="if(value.length>2)value=value.slice(0,2)"
                      size="mini"
                      placeholder=""
                      max="12"
                      min="1"
                    >
                      <span slot="prefix">第</span>
                      <span slot="suffix">版</span>
                    </el-input>
                  </div>
                </div>

                <div
                  class="base_item"
                  id="base_item"
                  style="padding-right: 2px"
                >
                  <span class="item_title" style="margin-left: 4px"
                    >包装方式</span
                  >
                  <div class="base_item_input">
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
                  v-if="form.businessType !== 'NOTE'"
                  class="base_item"
                  id="base_item"
                  style="padding-right: 2px"
                >
                  <span class="item_title" style="margin-left: 4px"
                    >每箱数量</span
                  >
                  <div class="base_item_input">
                    <el-input
                      v-model="form.boxNumber"
                      :readonly="!editable"
                      size="mini"
                      onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                      onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                      type="number"
                      oninput="if(value.length>9)value=value.slice(0,9)"
                    />
                  </div>
                </div>

                <div
                  v-if="
                    form.businessType == 'BUSINESS' ||
                    form.businessType == 'PACKING' ||
                    form.businessType == 'WATERMARK'
                  "
                  class="base_item"
                  id="base_item"
                  style="padding-right: 2px"
                >
                  <span class="item_title" style="margin-left: 4px"
                    >条形码</span
                  >
                  <div class="base_item_input">
                    <el-input
                      v-model="form.barCode"
                      :readonly="!editable"
                      size="mini"
                    />
                  </div>
                </div>

                <div
                  v-if="
                    form.businessType == 'BUSINESS' ||
                    form.businessType == 'PACKING' ||
                    form.businessType == 'WATERMARK'
                  "
                  class="base_item"
                  id="base_item"
                  style="padding-right: 2px"
                >
                  <span class="item_title" style="margin-left: 4px"
                    >日期唛</span
                  >
                  <div class="base_item_input">
                    <el-input
                      v-model="form.dateBrand"
                      :readonly="!editable"
                      size="mini"
                    />
                  </div>
                </div>

                <div id="pack_info_item" class="pack_info_item">
                  <span class="item_title"> 包装备注 </span>
                  <div class="pack_info_item_input_area">
                    <el-input
                      v-model="form.packRemark"
                      :readonly="!editable && !showChangeRemark"
                      size="mini"
                      :rows="3"
                      type="textarea"
                      resize="vertical"
                    />
                  </div>
                </div>
                <div id="pack_info_item" class="pack_info_item">
                  <span class="item_title require_info"> 备注信息 </span>
                  <div class="pack_info_item_input_area">
                    <el-input
                      v-model="form.workRemark"
                      :readonly="!editable && !showChangeRemark"
                      size="mini"
                      :rows="3"
                      type="textarea"
                      resize="vertical"
                    />
                  </div>
                </div>

                <div id="pack_info_item" class="pack_info_item">
                  <span class="item_title"> 送货备注 </span>
                  <div class="pack_info_item_input_area">
                    <el-input
                      v-model="form.deliveryRemark"
                      :readonly="!editable && !showChangeRemark"
                      size="mini"
                      :rows="3"
                      type="textarea"
                      resize="vertical"
                    />
                  </div>
                </div>
              </div>
            </div>
            <div id="option_btn_box" class="option_btn_box"></div>
          </div>
          <!-- 右侧部件 -->
          <div class="right_sider fl ml-15" ref="rightSider">
            <div class="right_content" :style="{ width: rightWitdh }">
              <!-- 部件信息  -->
              <div class="parts_box process_box">
                <div class="left_option">
                  <label>部件信息</label>
                </div>
                <div id="proc_table" class="process_table">
                  <el-table
                    id="table"
                    ref="labelHeadTable"
                    size="mini"
                    stripe
                    :data="form.parts"
                    style="width: 100%"
                    min-height="132px"
                    border
                    highlight-current-row
                    :cell-style="partRowStyleMaterials"
                    @row-click="onPartRowClick"
                    @cell-click="onPartRowClick"
                  >
                    <template v-for="(item, index) in add.partConfig">
                      <el-table-column
                        v-if="item.visible"
                        :key="index"
                        :prop="item.fieldName"
                        :label="item.label"
                        label-class-name="test"
                        :width="item.width"
                        align="center"
                      >
                        <template slot-scope="scope">
                          <!-- 部件名称 -->
                          <el-input
                            v-if="item.fieldName === 'name'"
                            v-model="scope.row.name"
                            size="mini"
                            :disabled="!editable"
                            :class="
                              scope.row.isShowNotValidatePartName
                                ? 'required_fields'
                                : ''
                            "
                          />

                          <!-- 本次生产数 -->
                          <el-input
                            :class="
                              scope.row.isShowNotValidate
                                ? 'required_fields'
                                : ''
                            "
                            v-else-if="item.fieldName === 'productNumber'"
                            v-model="scope.row.productNumber"
                            :disabled="!editable"
                            oninput="value=value.replace(/[^0-9]/g,'')"
                            class="el_compt"
                            size="mini"
                          />

                          <!-- 拼版数 -->
                          <el-input
                            v-else-if="item.fieldName === 'spellNumber'"
                            v-model="scope.row.spellNumber"
                            :disabled="!editable"
                            oninput="value=value.replace(/[^0-9]/g,'')"
                            class="el_compt"
                            size="mini"
                          />

                          <!-- 拼版策略 -->
                          <el-select
                            v-else-if="item.fieldName === 'pasteupType'"
                            v-model="scope.row.pasteupType"
                            clearable
                            :disabled="!editable"
                            class="el_compt"
                            size="mini"
                            placeholder=""
                            @change="(val) => onPasteupTypeChange(scope.row, val)"
                          >
                            <el-option
                              v-for="item in pasteupType"
                              :key="item.value"
                              :label="item.label"
                              :value="item.value"
                            />
                          </el-select>

                          <!-- 制版方式 -->
                          <el-select
                            v-else-if="item.fieldName === 'plateId'"
                            v-model="scope.row.plateId"
                            :disabled="!editable"
                            class="el_compt"
                            size="mini"
                            placeholder=""
                            clearable
                            @change="(val) => onPlateTypeChange(scope.row, val)"
                          >
                            <el-option
                              v-for="item in plateType"
                              :key="item.id"
                              :label="item.name"
                              :value="item.id"
                            />
                          </el-select>

                          <!-- 小料尺寸长 -->
                          <div v-else-if="item.fieldName === 'materialLength'">
                            <el-input
                              v-model="scope.row.materialLength"
                              :disabled="!editable"
                              size="mini"
                              oninput="value=value.replace(/[^0-9]/g,'')"
                            />
                          </div>

                          <!-- 小料尺寸宽 -->
                          <div v-else-if="item.fieldName === 'materialWidth'">
                            <el-input
                              v-model="scope.row.materialWidth"
                              :disabled="!editable"
                              size="mini"
                              oninput="value=value.replace(/[^0-9]/g,'')"
                            />
                          </div>

                          <!-- 部件P数 -->
                          <div v-else-if="item.fieldName === 'pNumber'">
                            <el-input
                              v-model="scope.row.pnumber"
                              :disabled="!editable"
                              size="mini"
                              oninput="value=value.replace(/[^0-9]/g,'')"
                            />
                          </div>
                          <!-- 联拼数 -->
                          <div v-else-if="item.fieldName === 'comboNumber'">
                            <el-input
                              v-model="scope.row.comboNumber"
                              :disabled="!editable"
                              size="mini"
                              oninput="value=value.replace(/[^0-9]/g,'')"
                            />
                          </div>

                          <span v-else>{{
                            scope.row[scope.column.property]
                          }}</span>
                        </template>
                      </el-table-column>
                    </template>
                    <el-table-column min-width="10" />
                  </el-table>
                </div>
              </div>

              <!-- 印前框  -->
              <div class="prepress_box process_box">
                <div class="left_option">
                  <label> 印前</label>
                  <i
                    class="el-icon-edit-outline option"
                    @click="addPartsProcess('PREPRESS')"
                    v-if="!isOpenBtn.save"
                  />
                </div>
                <div id="proc_table" class="process_table">
                  <el-table
                    id="table"
                    ref="processTable"
                    size="mini"
                    stripe
                    border
                    :data="currentTab.prepressDtos"
                    style="width: 100%"
                    min-height="116px"
                    @select="handleSelectionChange"
                    @select-all="
                      handleSelectAll($event, currentTab.prepressDtos)
                    "
                  >
                    <el-table-column
                      type="selection"
                      width="35"
                      :selectable="() => !isOpenBtn.save"
                    />
                    <template v-for="(item, index) in add.prepressConfig">
                      <el-table-column
                        v-if="item.visible"
                        :key="index"
                        :prop="item.fieldName"
                        :label="item.label"
                        label-class-name="test"
                        :width="item.width"
                        align="center"
                      >
                        <template slot-scope="scope">
                          <el-checkbox
                            v-if="item.fieldName === 'out'"
                            v-model="scope.row.out"
                            :disabled="!editable"
                          />
                          <el-checkbox
                            v-else-if="item.fieldName === 'qc'"
                            v-model="scope.row.qc"
                            :disabled="!editable"
                          />
                          <el-select
                            v-else-if="item.fieldName === 'machineId'"
                            v-model="scope.row.machineId"
                            :disabled="!editable"
                            size="mini"
                            placeholder="请选择"
                            style="width: 100%"
                            clearable
                            @visible-change="
                              preMachineSelectVisible($event, scope.row)
                            "
                          >
                            <el-option
                              v-for="item in scope.row.machines"
                              :key="item.id"
                              :label="item.name"
                              :value="item.id"
                            />
                          </el-select>

                          <div v-else-if="item.fieldName === 'setNumber'">
                            <el-input
                              v-model="scope.row.setNumber"
                              :disabled="!editable"
                              size="mini"
                              :placeholder="item.label"
                            />
                          </div>

                          <el-input
                            v-else-if="(item.fieldName === 'remark' || item.fieldName === 'printPlateSpec' || item.inputType === 'input') && !item.readonly"
                            v-model="scope.row[scope.column.property]"
                            :disabled="!editable"
                            size="mini"
                            :placeholder="item.label"
                          />

                          <span v-else-if="item.fieldName === 'partName'">{{
                            currentTab.name
                          }}</span>
                          <el-tooltip
                            v-else-if="item.fieldName === 'frontArchiveCodes'"
                            class="item"
                            effect="dark"
                            :content="scope.row[scope.column.property]"
                            placement="top"
                          >
                            <div style="display: flex">
                              <el-input
                                size="mini"
                                readonly
                                :disabled="!editable"
                                v-model="scope.row[scope.column.property]"
                                @click.native="
                                  openArchiveDialog({ type: 1 }, 2, scope.row)
                                "
                              />
                              <i
                                v-if="editable"
                                class="el-icon-edit el-input__icon"
                                style="color: #666; line-height: 22px"
                                @click="addArchiveDialog(2, 1)"
                              />
                              <i
                                v-if="editable"
                                class="el-icon-close"
                                style="
                                  cursor: pointer;
                                  line-height: 22px;
                                  padding-left: 5px;
                                "
                                @click="clearArchive(scope.row, 1)"
                              />
                            </div>
                          </el-tooltip>
                          <el-tooltip
                            v-else-if="item.fieldName === 'backArchiveCodes'"
                            class="item"
                            effect="dark"
                            :content="scope.row[scope.column.property]"
                            placement="top"
                          >
                            <div style="display: flex">
                              <el-input
                                size="mini"
                                readonly
                                :disabled="!editable"
                                v-model="scope.row[scope.column.property]"
                                @click.native="
                                  openArchiveDialog({ type: 1 }, 3, scope.row)
                                "
                              />
                              <i
                                v-if="editable"
                                class="el-icon-edit el-input__icon"
                                style="color: #666; line-height: 22px"
                                @click="addArchiveDialog(3, 1)"
                              />
                              <i
                                v-if="editable"
                                class="el-icon-close"
                                style="
                                  cursor: pointer;
                                  line-height: 22px;
                                  padding-left: 5px;
                                "
                                @click="clearArchive(scope.row, 2)"
                              />
                            </div>
                          </el-tooltip>
                          <span v-else>{{
                            scope.row[scope.column.property]
                          }}</span>
                        </template>
                      </el-table-column>
                    </template>
                    <el-table-column min-width="10" />
                  </el-table>
                </div>
              </div>

              <!-- 用料框 -->
              <div class="materials_box process_box">
                <div class="left_option">
                  <label>用料</label>
                  <i
                    class="el-icon-circle-plus-outline option"
                    @click="addMatrialItem"
                    v-if="editable"
                  />
                  <i
                    class="el-icon-remove-outline option"
                    @click="delMatrialItem"
                    v-if="editable"
                  />
                </div>
                <div id="proc_table" class="process_table">
                  <el-table
                    id="table"
                    ref="matTable"
                    border
                    size="mini"
                    stripe
                    :data="form.materials"
                    style="width: 100%; min-height: 170px"
                    highlight-current-row
                    @current-change="handleCurrentChange"
                    @cell-click="cellClickMaterials"
                    :cell-style="rowStyleMaterials"
                  >
                    <template v-for="(item, index) in add.materialsConfig">
                      <el-table-column
                        v-if="item.visible"
                        :key="index"
                        :prop="item.fieldName"
                        :label="item.label"
                        label-class-name="test"
                        :width="item.width"
                        align="center"
                      >
                        <template slot-scope="scope">
                          <!-- 设备 -->
                          <div v-if="item.fieldName === 'machineId'">
                            <el-select
                              v-model="scope.row.machineId"
                              clearable
                              :disabled="!editable"
                              size="mini"
                              placeholder=""
                            >
                              <el-option
                                v-for="ele in cutMach"
                                :key="ele.value"
                                :label="ele.label"
                                :value="ele.value"
                              />
                            </el-select>
                          </div>

                          <!-- 项目下拉 -->
                          <div v-else-if="item.fieldName === 'workMaterial'">
                            <el-select
                              v-model="scope.row.workMaterial"
                              clearable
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
                          <div v-else-if="item.fieldName === 'partName'">
                            <el-select
                              v-model="scope.row.partId"
                              clearable
                              :disabled="!editable"
                              :class="
                                scope.row.isShowNotValidatePartId
                                  ? 'required_fields'
                                  : ''
                              "
                              size="mini"
                              placeholder=""
                              @change="materialPartName($event, scope.row)"
                            >
                              <el-option
                                v-for="ele in form.parts"
                                :key="ele.id"
                                :label="ele.name"
                                :value="ele.id"
                              />
                            </el-select>

                            <!-- {{ scope.row.partName }} -->
                          </div>
                          <!-- 物料名称选择 -->
                          <div v-else-if="item.fieldName === 'materialName'">
                            <el-input
                              :class="
                                scope.row.isShowNotValidateMaterialName
                                  ? 'required_fields'
                                  : ''
                              "
                              v-model="scope.row.materialName"
                              readonly
                              :disabled="!editable && !showChangeWorkMaterial"
                              size="mini"
                              placeholder=""
                              @click.native="
                                openMaterialDialog(scope.row, scope.$index)
                              "
                            />
                          </div>

                          <!-- 开数 -->
                          <div v-else-if="item.fieldName === 'openNumber'">
                            <div @dblclick="selectOpen(scope.row)">
                              <el-input
                                v-model="scope.row.openNumber"
                                :disabled="!editable"
                                oninput="value=value.replace(/[^0-9]/g,'')"
                                size="mini"
                              />
                            </div>
                          </div>

                          <!-- 采购数 -->
                          <div v-else-if="item.fieldName === 'purNumber'">
                            <el-input
                              v-model="scope.row.purNumber"
                              :disabled="!editable"
                              oninput="value=value.replace(/[^0-9]/g,'')"
                              size="mini"
                            />
                          </div>

                          <!-- 采购数 -->
                          <div v-else-if="item.fieldName === 'planNumber'">
                            <el-input
                              v-model="scope.row.planNumber"
                              :disabled="!editable"
                              oninput="value=value.replace(/[^0-9]/g,'')"
                              size="mini"
                            />
                          </div>

                          <!-- 备注 -->
                          <div v-else-if="item.fieldName === 'remark'">
                            <el-input
                              v-model="scope.row.remark"
                              :disabled="!editable"
                              size="mini"
                            />
                          </div>

                          <!-- 出库 -->
                          <div v-else-if="item.fieldName === 'isOutStorage'">
                            <el-checkbox
                              :disabled="!editable"
                              v-model="scope.row.isOutStorage"
                            />
                          </div>
                          <!-- 切纸 -->
                          <div v-else-if="item.fieldName === 'paperCut'">
                            <el-checkbox
                              :disabled="!editable"
                              v-model="scope.row.paperCut"
                            />
                          </div>

                          <!-- 客来料 -->
                          <div v-else-if="item.fieldName === 'guestMaterial'">
                            <el-checkbox
                              :disabled="!editable"
                              v-model="scope.row.guestMaterial"
                              @change="guestMaterialCheck(scope.row)"
                            />
                          </div>

                          <!-- 分切 -->
                          <div v-else-if="item.fieldName === 'cut'">
                            <el-checkbox
                              :disabled="!editable"
                              v-model="scope.row.cut"
                            />
                          </div>

                          <!-- 要求到货时间 -->
                          <div
                            v-else-if="item.fieldName === 'requiredTime'"
                            id="el_date"
                          >
                            <el-date-picker
                              v-model="scope.row.requiredTime"
                              :disabled="!editable && !showChangeWorkMaterial"
                              size="mini"
                              type="datetime"
                              format="yyyy-MM-dd HH:mm:ss"
                              value-format="yyyy-MM-dd HH:mm:ss"
                            />
                          </div>

                          <!-- 换算单位 -->
                          <div v-else-if="item.fieldName === 'conversionUnit'">
                            <el-input
                              v-model="scope.row.conversionUnit"
                              :disabled="!editable"
                              size="mini"
                            />
                          </div>

                          <!-- 换算系数 -->
                          <div
                            v-else-if="item.fieldName === 'conversionFactor'"
                          >
                            <el-input
                              v-model="scope.row.conversionFactor"
                              :disabled="!editable"
                              size="mini"
                            />
                          </div>

                          <span v-else>{{
                            scope.row[scope.column.property]
                          }}</span>
                        </template>
                      </el-table-column>
                    </template>
                    <el-table-column min-width="10" />
                  </el-table>
                </div>
              </div>

              <!-- 印刷框 ; min-height: 116px-->
              <div class="print_box process_box">
                <div class="left_option">
                  <label>印刷</label>
                  <i
                    class="el-icon-edit-outline option"
                    @click="addPartsProcess('PRINT')"
                    v-if="!isOpenBtn.save"
                  />
                </div>
                <div id="proc_table" class="process_table">
                  <el-table
                    id="table"
                    ref="printTable"
                    border
                    size="mini"
                    stripe
                    :data="currentTab.printDtos"
                    style="width: 100%"
                    @select="handleSelectionChange"
                    min-height="300px"
                    @select-all="handleSelectAll($event, currentTab.printDtos)"
                  >
                    <el-table-column
                      type="selection"
                      width="35"
                      :selectable="() => !isOpenBtn.save"
                    />
                    <template v-for="(item, index) in add.printConfig">
                      <el-table-column
                        v-if="item.visible"
                        :key="index"
                        :prop="item.fieldName"
                        :label="item.label"
                        label-class-name="test"
                        :width="item.width"
                        align="center"
                      >
                        <template slot-scope="scope">
                          <!-- 工艺名称 -->
                          <div
                            v-if="item.fieldName === 'processId'"
                            id="none_bg_bor_sel"
                          >
                            {{ scope.row.processName }}
                          </div>

                          <!-- 印机选择 -->
                          <div
                            v-else-if="item.fieldName === 'machineId'"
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
                              clearable
                              v-model="scope.row.machineObj"
                              :disabled="
                                (scope.row.lockMach
                                  ? scope.row.lockMach
                                  : false) ||
                                !editable ||
                                currentTab.pasteupType == 'NONE'
                              "
                              size="mini"
                              placeholder="请选择"
                              style="width: 92%"
                              value-key="id"
                              popper-class="W220425009"
                              @visible-change="machineSelectVisible(scope.row)"
                              @change="onPrintMachineChange(scope.row)"
                            >
                              <div class="select_header_three">
                                <span>设备</span>
                                <span>产能空闲</span>
                                <span>设备状态</span>
                              </div>
                              <el-option
                                v-for="(ele, idxs) in scope.row.currentMachines"
                                :key="idxs"
                                :label="ele.name"
                                :value="ele"
                                style="padding: 0 20px"
                              >
                                <div
                                  style="
                                    display: flex;
                                    justify-content: space-between;
                                    width: 100%;
                                  "
                                >
                                  <span style="min-width: 100px">{{
                                    ele.name
                                  }}</span>
                                  <span
                                    style="
                                      font-size: 12px;
                                      padding-left: 10px;
                                      min-width: 100px;
                                    "
                                    >{{ ele.workEndTime }}</span
                                  >
                                  <span
                                    style="
                                      font-size: 12px;
                                      color: #f41717;
                                      padding-left: 10px;
                                      min-width: 100px;
                                      text-align: right;
                                    "
                                    >{{
                                      errorStateDesc(ele.errorStateDesc)
                                    }}</span
                                  >
                                </div>
                              </el-option>
                            </el-select>
                          </div>

                          <!-- 联机工艺 -->
                          <div v-else-if="item.fieldName === 'unionProcess'">
                            <el-select
                              v-model="scope.row.upObjs"
                              :disabled="
                                !editable || currentTab.pasteupType == 'NONE'
                              "
                              size="mini"
                              popper-class="double_select_container w250"
                              multiple
                              value-key="id"
                              placeholder="请选择"
                              @visible-change="upVisChange"
                              @change="unionProcessChange(scope.row)"
                              clearable
                            >
                              <el-option
                                v-for="ele in unionPrs"
                                :key="ele.id"
                                :label="ele.name"
                                :value="ele"
                              />
                            </el-select>
                          </div>

                          <!-- 外协 -->
                          <div v-else-if="item.fieldName === 'out'">
                            <el-checkbox
                              v-model="scope.row.out"
                              :disabled="!editable"
                              :class="
                                form.state !== 'SAVED' && scope.row.out
                                  ? 'custom-disable'
                                  : ''
                              "
                            />
                          </div>

                          <!-- 备注 -->
                          <div v-else-if="item.fieldName === 'remark'">
                            <el-input
                              v-model="scope.row.remark"
                              :disabled="!editable"
                              size="mini"
                            />
                          </div>
                          
                          <!-- 入库 -->
                          <div v-else-if="item.fieldName === 'receipt'">
                            <el-checkbox
                              v-model="scope.row.receipt"
                              :disabled="!editable"
                              :class="
                                form.state !== 'SAVED' && scope.row.receipt
                                  ? 'custom-disable'
                                  : ''
                              "
                            />
                          </div>

                          <!-- 质检 -->
                          <div v-else-if="item.fieldName === 'qc'">
                            <el-checkbox
                              v-model="scope.row.qc"
                              :disabled="!editable"
                              :class="
                                form.state !== 'SAVED' && scope.row.qc
                                  ? 'custom-disable'
                                  : ''
                              "
                            />
                          </div>
                          <!-- 正面印色 -->
                          <div
                            v-else-if="item.fieldName === 'frontC'"
                            class="flex"
                          >
                            <el-tooltip
                              v-show="form.businessType !== 'GRAVURE'"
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
                                clearable
                                :disabled="
                                  !editable || currentTab.pasteupType == 'NONE'
                                "
                                size="mini"
                                multiple
                                popper-class="double_select_container w100"
                                placeholder="请选择"
                                style="width: 100%"
                                @change="frontChange(scope.row)"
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
                          </div>

                          <!-- 正面专色 -->
                          <div
                            v-else-if="item.fieldName === 'frontSc'"
                            class="flex"
                          >
                            <el-tooltip
                              class="item"
                              :disabled="
                                !scope.row.frontSc ||
                                scope.row.frontSc.length === 0 ||
                                currentTab.pasteupType == 'NONE'
                              "
                              effect="dark"
                              :content="
                                scope.row.frontSc
                                  ? scope.row.frontSc.join(',')
                                  : ''
                              "
                              placement="top"
                            >
                              <el-select
                                clearable
                                v-model="scope.row.frontSc"
                                size="mini"
                                multiple
                                :disabled="!editable"
                                default-first-option
                                placeholder="请选择"
                                @visible-change="initAfterFilterSpcColors"
                                style="width: 100%"
                                @change="frontChange(scope.row)"
                              >
                                <div>
                                  <el-input
                                    v-model.trim="newSpcColor"
                                    size="mini"
                                    type="text"
                                    style="margin: 0 20px; width: 82%"
                                    @keyup.enter.native="
                                      addOption(scope.row, 'frontSc')
                                    "
                                    @input="spcColorQuery"
                                  >
                                    <i
                                      slot="suffix"
                                      class="el-icon-check select_input_icon"
                                      @click="addOption(scope.row, 'frontSc')"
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
                            v-else-if="item.fieldName === 'backC'"
                            class="flex"
                          >
                            <el-tooltip
                              class="item"
                              v-show="form.businessType !== 'GRAVURE'"
                              :disabled="
                                !scope.row.backC ||
                                scope.row.backC.length === 0 ||
                                currentTab.pasteupType == 'SINGLE'
                              "
                              effect="dark"
                              :content="
                                scope.row.backC ? scope.row.backC.join(',') : ''
                              "
                              placement="top"
                            >
                              <el-select
                                v-model="scope.row.backC"
                                :disabled="
                                  !editable ||
                                  currentTab.pasteupType == 'SINGLE'
                                "
                                size="mini"
                                multiple
                                popper-class="double_select_container w100"
                                placeholder="请选择"
                                clearable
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
                          </div>

                          <!-- 反面专色 -->
                          <div
                            v-else-if="item.fieldName === 'backSc'"
                            class="flex"
                          >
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
                              <el-select
                                v-model="scope.row.backSc"
                                :disabled="
                                  !editable ||
                                  currentTab.pasteupType == 'SINGLE'
                                "
                                size="mini"
                                multiple
                                clearable
                                default-first-option
                                placeholder="请选择"
                                @visible-change="initAfterFilterSpcColors"
                              >
                                <div>
                                  <el-input
                                    v-model.trim="newSpcColor"
                                    size="mini"
                                    type="text"
                                    style="margin: 0 20px; width: 82%"
                                    @keyup.enter.native="
                                      addOption(scope.row, 'backSc')
                                    "
                                    @input="spcColorQuery"
                                  >
                                    <i
                                      slot="suffix"
                                      class="el-icon-check select_input_icon"
                                      @click="addOption(scope.row, 'backSc')"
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
                          <div v-else-if="item.fieldName === 'printLoss'">
                            <el-input
                              v-model="scope.row.printLoss"
                              :disabled="!editable"
                              size="mini"
                              style="width: 70%"
                              oninput="value=value.replace(/[^0-9]/g,'')"
                            />
                            <span>*{{ scope.row.tieNum }}</span>
                          </div>

                          <!-- 装损 -->
                          <div v-else-if="item.fieldName === 'postprintLoss'">
                            <el-input
                              v-model="scope.row.postprintLoss"
                              :disabled="!editable"
                              size="mini"
                              oninput="value=value.replace(/[^0-9]/g,'')"
                            />
                          </div>

                          <!-- 印损 -->
                          <div v-else-if="item.fieldName === 'times'">
                            <el-input
                              v-model="scope.row.times"
                              :disabled="!editable"
                              size="mini"
                              style="width: 70%"
                              oninput="value=value.replace(/[^0-9]/g,'')"
                            />
                            <span>*{{ scope.row.tieNum }}</span>
                          </div>

                          <!-- 拉规 -->
                          <div v-else-if="item.fieldName === 'pullGauge'">
                            <el-select
                              v-model="scope.row.pullGauge"
                              multiple
                              :disabled="!editable"
                              clearable
                              size="mini"
                              placeholder="请选择"
                              @change="pullGaugeChange($event, scope.row)"
                            >
                              <el-option
                                v-for="(ele, index) in pull"
                                :key="index"
                                :label="ele.label"
                                :value="ele.value"
                              />
                            </el-select>
                          </div>

                          <!-- 部件名称 -->
                          <span v-else-if="item.fieldName === 'partName'">{{
                            currentTab.name
                          }}</span>

                          <!-- 下机小料数 -->
                          <span
                            v-else-if="item.fieldName === 'machFinishNumber'"
                          >
                            {{ scope.row.machFinishNumber }}*{{
                              scope.row.tieNum
                            }}</span
                          >

                          <!-- 咬口 -->
                          <div v-else-if="item.fieldName === 'plateBite'">
                            <el-input
                              v-model="scope.row.plateBite"
                              :disabled="!editable"
                              size="mini"
                            />
                          </div>

                          <span v-else>{{
                            scope.row[scope.column.property]
                          }}</span>
                        </template>
                      </el-table-column>
                    </template>
                    <el-table-column min-width="10" />
                  </el-table>
                </div>
              </div>
              <!-- 印后框 -->
              <div class="after_print_box process_box">
                <div class="left_option">
                  <label>印后</label>
                  <i
                    class="el-icon-edit-outline option"
                    @click="addPartsProcess('POSTPRINT')"
                    v-if="!isOpenBtn.save || showChangeProcess"
                  />
                </div>
                <div id="proc_table" class="process_table">
                  <el-table
                    border
                    id="table"
                    ref="afterTable"
                    size="mini"
                    stripe
                    :data="currentTab.afterDtos"
                    style="width: 100%"
                    min-height="190px"
                    @select="handleSelectionChange"
                    @select-all="handleSelectAll($event, currentTab.afterDtos)"
                  >
                    <el-table-column
                      type="selection"
                      width="35"
                      :selectable="() => !isOpenBtn.save"
                    />
                    <template v-for="(item, index) in add.afterConfig">
                      <el-table-column
                        v-if="item.visible"
                        :key="index"
                        :prop="item.fieldName"
                        :label="item.label"
                        label-class-name="test"
                        :width="item.width"
                        align="center"
                      >
                        <template slot-scope="scope">
                          <!-- 工艺名称 -->
                          <div
                            v-if="item.fieldName === 'processId'"
                            id="none_bg_bor_sel"
                          >
                            {{ scope.row.processName }}
                          </div>
                          <!-- 外协 -->
                          <div v-else-if="item.fieldName === 'out'">
                            <el-checkbox
                              v-model="scope.row.out"
                              :disabled="!editable && !showChangeProcess"
                              :class="
                                form.state !== 'SAVED' && scope.row.out
                                  ? 'custom-disable'
                                  : ''
                              "
                            />
                          </div>

                          <!-- 备注 -->
                          <div v-else-if="item.fieldName === 'remark'">
                            <el-input
                              v-model="scope.row.remark"
                              :disabled="!editable"
                              size="mini"
                            />
                          </div>

                          <!-- 质检 -->
                          <div v-else-if="item.fieldName === 'qc'">
                            <el-checkbox
                              v-model="scope.row.qc"
                              :disabled="!editable && !showChangeProcess"
                              :class="
                                form.state !== 'SAVED' && scope.row.qc
                                  ? 'custom-disable'
                                  : ''
                              "
                            />
                          </div>
                          <!-- 入库 -->
                          <div v-else-if="item.fieldName === 'receipt'">
                            <el-checkbox
                              v-model="scope.row.receipt"
                              :disabled="!editable && !showChangeProcess"
                              :class="
                                form.state !== 'SAVED' && scope.row.receipt
                                  ? 'custom-disable'
                                  : ''
                              "
                            />
                          </div>
                          <!-- 设备 -->
                          <div v-else-if="item.fieldName === 'machineId'">
                            <el-select
                              v-model="scope.row.machineName"
                              :disabled="!editable && !showChangeProcess"
                              size="mini"
                              placeholder="请选择"
                              style="width: 100%"
                              clearable
                              @change="changeAfterMachine(scope.row, $event)"
                              @visible-change="
                                afterMachineSelectVisible($event, scope.row)
                              "
                            >
                              <el-option
                                v-for="item in scope.row.workAfterMachines"
                                :key="item.id"
                                :label="item.name"
                                :value="item.id"
                              />
                            </el-select>
                          </div>
                          <!-- 损耗 -->
                          <div v-else-if="item.fieldName === 'loss'">
                            <el-input
                              v-model="scope.row.loss"
                              :disabled="!editable && !showChangeProcess"
                              size="mini"
                              oninput="value=value.replace(/[^0-9]/g,'')"
                            />
                          </div>
                          <!-- 任务数 -->
                          <div v-else-if="item.fieldName === 'number'">
                            <el-input
                              v-model="scope.row.number"
                              :disabled="!editable && !showChangeProcess"
                              size="mini"
                              oninput="value=value.replace(/[^0-9]/g,'')"
                            />
                          </div>
                          <el-tooltip
                            v-else-if="item.fieldName === 'dieCode'"
                            class="item"
                            effect="dark"
                            :content="scope.row[scope.column.property]"
                            placement="top"
                          >
                            <div style="display: flex">
                              <el-input
                                size="mini"
                                readonly
                                :disabled="!editable && !showChangeProcess"
                                v-model="scope.row[scope.column.property]"
                                @click.native="openDieSelect(scope.row)"
                              />
                              <i
                                class="el-icon-picture-outline"
                                style="
                                  cursor: pointer;
                                  line-height: 22px;
                                  padding-left: 5px;
                                "
                                @click="showDieImage(scope.row)"
                              />
                              <i
                                v-if="editable || showChangeProcess"
                                class="el-icon-close"
                                style="
                                  cursor: pointer;
                                  line-height: 22px;
                                  padding-left: 5px;
                                "
                                @click="clearDie(scope.row)"
                              />
                            </div>
                          </el-tooltip>
                          <!-- 其他输入框 -->
                          <span v-else-if="item.fieldName === 'partName'">{{
                            currentTab.name
                          }}</span>

                          <span v-else>{{
                            scope.row[scope.column.property]
                          }}</span>
                        </template>
                      </el-table-column>
                    </template>
                    <el-table-column min-width="10" />
                  </el-table>
                </div>
              </div>

              <!-- 成型框-->
              <div class="forming_box process_box">
                <div class="left_option">
                  <label>成型</label>
                  <i
                    class="el-icon-edit-outline option"
                    @click="addPartsProcess('FORMING')"
                    v-if="!isOpenBtn.save || showChangeProcess"
                  />
                </div>
                <div id="proc_table" class="process_table">
                  <el-table
                    border
                    id="table"
                    ref="formingTable"
                    size="mini"
                    stripe
                    :data="form.formings"
                    style="width: 100%"
                    min-height="170px"
                    @select="handleSelectionChange"
                    @select-all="handleSelectAll($event, form.formings)"
                  >
                    <el-table-column
                      type="selection"
                      width="35"
                      :selectable="() => !isOpenBtn.save"
                    />
                    <template v-for="(item, index) in add.formaingConfig">
                      <el-table-column
                        v-if="item.visible"
                        :key="index"
                        :prop="item.fieldName"
                        :label="item.label"
                        label-class-name="test"
                        :width="item.width"
                        align="center"
                      >
                        <template slot-scope="scope">
                          <!-- 工艺名称 -->
                          <div
                            v-if="item.fieldName === 'processId'"
                            id="none_bg_bor_sel"
                          >
                            {{ scope.row.processName }}
                          </div>
                          <!-- 设备 -->
                          <div v-else-if="item.fieldName === 'machineId'">
                            <el-select
                              v-model="scope.row.machineName"
                              :disabled="!editable && !showChangeProcess"
                              size="mini"
                              placeholder="请选择"
                              style="width: 100%"
                              clearable
                              @change="changeformMachine(scope.row, $event)"
                              @visible-change="
                                formMachineSelectVisible($event, scope.row)
                              "
                            >
                              <el-option
                                v-for="item in scope.row.workFormMachines"
                                :key="item.id"
                                :label="item.name"
                                :value="item.id"
                              />
                            </el-select>
                          </div>

                          <!-- 备注 -->
                          <div v-else-if="item.fieldName === 'remark'">
                            <el-input
                              v-model="scope.row.remark"
                              :disabled="!editable"
                              size="mini"
                            />
                          </div>

                          <!-- 外协 -->
                          <div v-else-if="item.fieldName === 'out'">
                            <el-checkbox
                              v-model="scope.row.out"
                              :disabled="!editable && !showChangeProcess"
                              :class="
                                form.state !== 'SAVED' && scope.row.out
                                  ? 'custom-disable'
                                  : ''
                              "
                            />
                          </div>
                          <!-- 质检 -->
                          <div v-else-if="item.fieldName === 'qc'">
                            <el-checkbox
                              v-model="scope.row.qc"
                              :disabled="!editable && !showChangeProcess"
                              :class="
                                form.state !== 'SAVED' && scope.row.qc
                                  ? 'custom-disable'
                                  : ''
                              "
                            />
                          </div>
                          <!-- 入库 -->
                          <div v-else-if="item.fieldName === 'receipt'">
                            <el-checkbox
                              v-model="scope.row.receipt"
                              :disabled="!editable && !showChangeProcess"
                              :class="
                                form.state !== 'SAVED' && scope.row.receipt
                                  ? 'custom-disable'
                                  : ''
                              "
                            />
                          </div>
                          <!-- 损耗 -->
                          <div v-else-if="item.fieldName === 'loss'">
                            <el-input
                              v-model="scope.row.loss"
                              :disabled="!editable && !showChangeProcess"
                              oninput="value=value.replace(/[^0-9]/g,'')"
                              size="mini"
                            />
                          </div>
                          <!-- 任务数 -->
                          <div v-else-if="item.fieldName === 'number'">
                            <el-input
                              v-model="scope.row.number"
                              :disabled="!editable && !showChangeProcess"
                              oninput="value=value.replace(/[^0-9]/g,'')"
                              size="mini"
                            />
                          </div>
                          <!-- 其他输入框 -->

                          <span v-else>{{
                            scope.row[scope.column.property]
                          }}</span>
                        </template>
                      </el-table-column>
                    </template>
                    <el-table-column min-width="10" />
                  </el-table>
                </div>
              </div>
              <!-- 工艺路线 -->
              <div v-if="false" class="process_map process_box">
                <div class="left_option">
                  <label>工艺路线</label>
                  <!-- <i class="el-icon-setting option" />
                <i class="el-icon-edit-outline option" /> -->
                </div>
                <div class="process_box map_con">
                  <!-- <div>
                  {{
                    currentTab.processFlow
                      ? currentTab.processFlow.join(' -> ')
                      : '暂无工艺路线'
                  }}
                </div> -->
                  <div
                    v-for="item in form.processFlow"
                    :key="item"
                    class="map_con_item"
                  >
                    {{ item }}
                  </div>
                  <div class="map_con_item">
                    {{ form.formProcessFlow }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div
          class="rightScroll"
          :style="{
            width: `calc(100% - ${sidebar.opened ? '510px' : '361px'})`,
          }"
          @scroll="rightScroll"
        >
          <div :style="{ width: rightWitdh }"></div>
        </div>
      </div>
    </div>
    <!-- </el-dialog> -->

    <v-tour name="myTour" :steps="steps" :options="myOptions" />
    <template>
      <customerSelecter ref="cuser" :showCuser.sync="showCuser" />
    </template>
    <archiveSelect
      ref="archser"
      :customer-id="form.customerId"
      :isSelection="archiveIsSelect"
      :tableHeaderTtile="recordLocation"
    />

    <materialSelect
      ref="matser"
      :mat-type="workMaterial"
      :material-type-id="materialTypeId"
    />

    <processSelector
      ref="prcstr"
      type="工单"
      :mach-process-list="currentTableData"
      @finishProcessSelect="finishProcessSelect"
    />

    <uploadForm ref="fileform" :work-sheet="workSheet" />
    <dieModelSelect ref="dieser" />
    <rollerModelSeelct ref="roller" />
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
      width="1280px"
      :before-close="closeMatDialog"
    >
      <template v-if="matDialogVisible">
        <matDialog
          :isShowOnlyProduct="isShowOnlyProduct"
          :multiple="false"
          :material-type="materialTtype"
          :work-type="'pricing'"
          isInventory="1"
          @reception="reception"
        />
      </template>
    </el-dialog>

    <previewModel ref="picmodel" :pic-list="modelPicList" />
    <!-- 添加档案 -->
    <eForm
      :visible.sync="addArchiveDiag"
      @submit="getAddArchiveDialog"
      :eFormType="eFormType"
      :customerId="customerIdProp"
      :customers="dieCustomers"
      v-if="addArchiveDiag"
    />

    <WorkExplain
      @workExplainFn="workExplainFn"
      :showWorkExplain.sync="showWorkExplain"
      :fromData="form"
      v-if="showWorkExplain"
    />

    <el-dialog :visible.sync="verifyWorkShow" append-to-body width="60%">
      <VerifyWork
        :tableData="chaaeckouTableData"
        @cancel="verifyWorkShow = false"
        @confirm="confirmReview"
      />
    </el-dialog>

    <el-dialog
      title="备注"
      append-to-body
      :close-on-click-modal="false"
      :visible.sync="finishRemarkVisible"
      width="420px"
    >
      <el-form>
        <el-form-item>
          <el-input
            type="textarea"
            v-model="form.finishRemark"
            readonly
            style="font-size: 15px; font-weight: bolde"
          />
        </el-form-item>
      </el-form>
      <!-- <span slot="footer" class="dialog-footer">
        <el-button @click="remarkClose">取消</el-button>
      </span> -->
    </el-dialog>
  </div>
</template>

<script>
import FormSheet from "./methods/form";
export default FormSheet;
</script>
<style lang="scss" scoped>
@import "./style/form/scoped.scss";
</style>

<style rel="stylesheet/scss" lang="scss" scoped>
.options {
  display: flex;
  align-items: center;
  .opt1 {
    margin-left: 5px;
    // ::v-deep .el-button {
    color: #909399 !important;
    background: rgb(243.9, 244.2, 244.8) !important;
    border-color: rgb(210.6, 211.8, 214.2) !important;
    // }
  }
  .opt1:hover,
  .opt1:focus {
    background: #909399 !important;
    border-color: #909399 !important;
    color: #fff !important;
  }
}

.require_info {
  font-weight: 600;
  color: #000 !important;
}
::v-deep .el-input-number .el-input__inner {
  text-align: left;
}

::v-deep .custom-disable {
  .el-checkbox__input.is-checked .el-checkbox__inner {
    background-color: #409eff !important;
    border-color: #409eff !important;
  }
  .el-checkbox__input.is-checked + .el-checkbox__label {
    color: #409eff !important;
  }
}

::v-deep
  .el-tree--highlight-current
  .el-tree-node.is-current
  > .el-tree-node__content {
  background: #c7e0f7 !important; /* 选中节点的背景颜色 */
}
</style>

<style rel="stylesheet/scss" lang="scss">
@import "./style/form/cover.scss";
</style>
